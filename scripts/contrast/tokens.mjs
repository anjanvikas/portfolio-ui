// Token-pair contrast audit. Plain Node, no deps.
// Usage: node scripts/contrast/tokens.mjs   (exit 1 if any used text pair < 4.5)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, "../../app/globals.css"), "utf8");

// Parse ONLY the light :root blocks (dark mode is out of scope / force-off).
const vars = {};
for (const m of css.matchAll(/(^|\n):root\s*\{([\s\S]*?)\n\}/g)) {
  for (const d of m[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) vars[d[1]] = d[2].trim();
}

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

function table(title, rows, threshold, strict) {
  console.log(`\n### ${title} (threshold ${threshold}:1)\n`);
  console.log("| fg | bg | alpha | ratio | result | where |");
  console.log("|---|---|---|---|---|---|");
  for (const p of rows) {
    if (p.skip) continue;
    const r = measure(p);
    const ok = r >= threshold;
    if (!ok && strict) failures++;
    console.log(
      `| ${p.fg} | ${p.bg}${p.bgOver ? ` over ${p.bgOver}` : ""} | ${p.alpha ?? 1} | ${r.toFixed(2)} | ${ok ? "pass" : strict ? "**FAIL**" : "below (info)"} | ${p.where} |`,
    );
  }
}

table("Used text pairs", pairs.text, 4.5, true);
table("Non-text UI (focus rings, icons, underlines)", pairs.nonText, 3, true);
table("Informational", pairs.info, 4.5, false);

// Full matrix of text tokens x surfaces so new combinations are visible.
const fgs = ["ink", "ink-body", "pencil", "pen-red", "pen-blue", "code-ink", "code-comment", "code-keyword", "code-string", "code-number", "code-title", "paper"];
const bgs = ["paper", "sheet", "sticky", "sticky-sky", "sticky-mint", "sticky-pink", "highlight-yellow", "highlight-sky", "highlight-pink", "highlight-mint", "cork", "code", "cover"];
console.log("\n### Matrix (text token x surface; < 4.5 marked *)\n");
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

console.log(`\n${failures === 0 ? "OK" : "FAILED"}: ${failures} used text pair(s) below 4.5:1`);
process.exit(failures === 0 ? 0 : 1);
