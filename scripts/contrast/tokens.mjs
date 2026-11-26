// Token-pair contrast audit. Plain Node, no deps.
// Usage: node scripts/contrast/tokens.mjs [--scheme=light|dark|both]
// Exit 1 if any used text pair < 4.5, a non-text pair < 3, or an AC1 table row
// (doc table -> token dark value) mismatches.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../../app/globals.css"), "utf8");

// Parse :root (light) and .dark (overrides). Dark resolves as override, else light.
function block(re) {
  const out = {};
  for (const m of css.matchAll(re)) {
    for (const d of m[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) out[d[1]] = d[2].trim();
  }
  return out;
}
const lightVars = block(/(^|\n):root\s*\{([\s\S]*?)\n\}/g);
const darkVars = { ...lightVars, ...block(/(^|\n)\.dark\s*\{([\s\S]*?)\n\}/g) };
let vars = lightVars;

const arg = process.argv.find((a) => a.startsWith("--scheme="));
const schemeArg = arg ? arg.split("=")[1] : "both";
if (!["light", "dark", "both"].includes(schemeArg)) {
  console.error("--scheme must be light, dark or both");
  process.exit(2);
}
const schemes = schemeArg === "both" ? ["light", "dark"] : [schemeArg];

function parseColor(v) {
  v = v.trim();
  let m = /^#([0-9a-f]{6})$/i.exec(v);
  if (m) {
    const n = parseInt(m[1], 16);
    return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: 1 };
  }
  m = /^#([0-9a-f]{3})$/i.exec(v);
  if (m) {
    const [r, g, b] = m[1].split("").map((c) => parseInt(c + c, 16));
    return { r, g, b, a: 1 };
  }
  m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(v);
  if (m) return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  return null;
}

function token(name, depth = 0) {
  let v = vars[name];
  if (v === undefined) throw new Error(`unknown token --${name}`);
  const alias = /^var\(--([\w-]+)\)$/.exec(v);
  if (alias && depth < 4) return token(alias[1], depth + 1);
  const c = parseColor(v);
  if (!c) throw new Error(`cannot parse --${name}: ${v}`);
  return c;
}

const over = (fg, bg, alpha = 1) => {
  const a = fg.a * alpha;
  return {
    r: fg.r * a + bg.r * (1 - a),
    g: fg.g * a + bg.g * (1 - a),
    b: fg.b * a + bg.b * (1 - a),
    a: 1,
  };
};
const lin = (c) => {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// Resolve a pair to a ratio. bg is composited over `paper` if translucent
// (or over `bgOver`); fg is composited over the resulting bg.
function measure(p) {
  let bg = token(p.bg);
  let alpha = p.alpha ?? 1;
  if (bg.a < 1) bg = over(bg, token(p.bgOver ?? "paper"));
  else if (p.bgOver) {
    // pair describes fg text over a tinted bg (alpha) that itself sits on bgOver
    bg = over({ ...bg, a: alpha }, token(p.bgOver));
    alpha = 1;
  }
  const fg = over(token(p.fg), bg, alpha);
  return ratio(fg, bg);
}

const pairs = JSON.parse(readFileSync(join(here, "pairs.json"), "utf8"));
let failures = 0;

function table(title, rows, threshold, strict, scheme) {
  const rs = rows.filter((p) => !p.skip && (!p.scheme || p.scheme === scheme));
  console.log(`\n### ${title} [${scheme}] (threshold ${threshold}:1)\n`);
  console.log("| fg | bg | alpha | ratio | result | where |");
  console.log("|---|---|---|---|---|---|");
  for (const p of rs) {
    const r = measure(p);
    const ok = r >= threshold;
    if (!ok && strict) failures++;
    console.log(
      `| ${p.fg} | ${p.bg}${p.bgOver ? ` over ${p.bgOver}` : ""} | ${p.alpha ?? 1} | ${r.toFixed(2)} | ${ok ? "pass" : strict ? "**FAIL**" : "below (info)"} | ${p.where} |`,
    );
  }
}

// Full matrix of text tokens x surfaces so new combinations are visible.
const fgs = ["ink", "ink-body", "pencil", "pen-red", "pen-blue", "ink-on-color", "pencil-on-color", "code-ink", "code-comment", "code-keyword", "code-string", "code-number", "code-title", "paper"];
const bgs = ["paper", "sheet", "sticky", "sticky-sky", "sticky-mint", "sticky-pink", "highlight-yellow", "highlight-sky", "highlight-pink", "highlight-mint", "sticker-plain", "polaroid", "cork", "code", "cover"];
function matrix(scheme) {
  console.log(`\n### Matrix [${scheme}] (text token x surface; < 4.5 marked *)\n`);
  console.log(`| fg \\ bg | ${bgs.join(" | ")} |`);
  console.log(`|---|${bgs.map(() => "---").join("|")}|`);
  for (const f of fgs) {
    const cells = bgs.map((b) => {
      try {
        const r = measure({ fg: f, bg: b });
        return r.toFixed(1) + (r < 4.5 ? "*" : "");
      } catch {
        return "n/a";
      }
    });
    console.log(`| ${f} | ${cells.join(" | ")} |`);
  }
}

for (const scheme of schemes) {
  vars = scheme === "dark" ? darkVars : lightVars;
  console.log(`\n## ${scheme.toUpperCase()} mode`);
  table("Used text pairs", pairs.text, 4.5, true, scheme);
  table("Non-text UI (focus rings, icons, underlines, field edges)", pairs.nonText, 3, true, scheme);
  table("Informational", pairs.info, 4.5, false, scheme);
  matrix(scheme);
}

// ---- AC1 table: each row of notebook-redesign.md "Dark mode" -> token(s) -> expected value.
// The claimed ratios are the doc's own; the computed ones are printed beside them.
// "Ruled line" is from the Night canvas table. Light values are asserted too.
// Always runs, whatever --scheme was asked for (it asserts both values).
{
  const hex = (c) =>
    "#" + [c.r, c.g, c.b].map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
  const rgba = (c) => `rgba(${c.r},${c.g},${c.b},${+c.a.toFixed(2)})`;
  const ROWS = [
    { role: "Desk", tokens: ["paper"], light: "#fbf7ee", dark: "#15171c" },
    { role: "Sheet", tokens: ["sheet"], light: "#fffdf8", dark: "#1d2027" },
    { role: "Text", tokens: ["ink"], light: "#1f1b16", dark: "#ece7de", vs: "sheet", claim: "13.2" },
    { role: "Blog body", tokens: ["ink-body"], light: "#2a251f", dark: "#dcd6cb", vs: "sheet", claim: "11.3" },
    { role: "Secondary text", tokens: ["pencil"], light: "#5e574d", dark: "#a9a39a", vs: "sheet", claim: "6.5" },
    { role: "Borders", tokens: ["line", "border", "input"], light: "#1f1b16", dark: "#454b58", skipLight: ["border", "input"] },
    { role: "Primary button", tokens: ["primary"], light: "#1f1b16", dark: "#f2d16b", fg: "primary-foreground", claim: "11.7" },
    { role: "Primary button text (Night canvas)", tokens: ["primary-foreground"], light: "#fffdf8", dark: "#1d1a14" },
    { role: "Highlighter", tokens: ["glow-yellow"], dark: "rgba(242,209,107,0.38)", light: "#ffe27a", vs: "sheet", fgTok: "ink" },
    { role: "Sticky notes", tokens: ["sticky"], light: "#fff3a8", dark: "#e3d58a", fg: "ink-on-color", claim: "8.2-11.7" },
    { role: "Code block", tokens: ["code"], light: "#1f1b16", dark: "#0f1115" },
    { role: "Ruled line (Night)", tokens: ["rule-blue"], light: "#dce8f5", dark: "#2a303b" },
  ];
  console.log("\n## AC1 table: doc table row -> token (light and dark values asserted)\n");
  console.log("| Role | Token | Light (expected) | Light (actual) | Dark (expected) | Dark (actual) | Doc ratio | Computed | Result |");
  console.log("|---|---|---|---|---|---|---|---|---|");
  let ac1Fail = 0;
  const norm = (c) => (c.a < 1 ? rgba(c) : hex(c));
  for (const row of ROWS) {
    for (const tk of row.tokens) {
      vars = darkVars;
      const dk = norm(token(tk));
      vars = lightVars;
      const lt = row.skipLight?.includes(tk) ? null : norm(token(tk));
      // border/input are ink-at-18% mixes in light, so only the dark value is asserted.
      const okD = dk === row.dark;
      const okL = lt === null || lt === row.light;
      let computed = "—";
      vars = darkVars;
      if (row.fg) computed = ratio(token(row.fg), token(tk)).toFixed(1);
      else if (row.vs) {
        const bg = token(row.vs);
        const fg = token(row.fgTok ?? tk);
        computed = row.fgTok
          ? ratio(fg, over(token(tk), bg)).toFixed(1)
          : ratio(fg, bg).toFixed(1);
      }
      const ok = okD && okL;
      if (!ok) ac1Fail++;
      console.log(
        `| ${row.role} | --${tk} | ${row.skipLight?.includes(tk) ? "n/a" : row.light} | ${lt ?? "n/a"} | ${row.dark} | ${dk} | ${row.claim ?? "—"} | ${computed} | ${ok ? "pass" : "**MISMATCH**"} |`,
      );
    }
  }
  failures += ac1Fail;
  console.log(`\n${ac1Fail === 0 ? "AC1 OK" : "AC1 FAILED"}: ${ac1Fail} row(s) differ from the doc table`);
}

// ---- Coverage regression: on-color text pairs must be measured for every
// light-in-dark surface (so a new surface or a deleted pair is noticed).
{
  const surfaces = ["sticky", "sticky-sky", "sticky-mint", "sticky-pink", "highlight-yellow", "highlight-sky", "highlight-pink", "highlight-mint", "sticker-plain", "polaroid"];
  const has = (fg, bg, sc) => pairs.text.some((p) => !p.skip && p.fg === fg && p.bg === bg && (!p.scheme || p.scheme === sc));
  const missing = [];
  for (const sc of schemes) {
    for (const bg of surfaces) {
      for (const fg of ["ink-on-color", "pencil-on-color"]) if (!has(fg, bg, sc)) missing.push(`${fg} on ${bg} [${sc}]`);
    }
    for (const bg of ["sticky", "sticky-sky", "sticky-mint", "sticky-pink"]) {
      for (const fg of ["pen-red-on-color", "pen-blue-on-color"]) if (!has(fg, bg, sc)) missing.push(`${fg} on ${bg} [${sc}]`);
    }
  }
  console.log(`\n## on-color coverage: ${missing.length === 0 ? "all on-color pairs are measured" : "MISSING " + missing.join(", ")}`);
  if (missing.length) failures += missing.length;
}

console.log(`\n${failures === 0 ? "OK" : "FAILED"}: ${failures} failure(s) (text < 4.5:1, non-text < 3:1, or AC1 mismatch)`);
process.exit(failures === 0 ? 0 : 1);
