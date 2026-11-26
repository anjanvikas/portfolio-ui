// Computed-style contrast audit over the public pages (axe color-contrast +
// a custom walker for what axe marks "incomplete"). Run against a production
// build:  AUDIT_BASE_URL=http://localhost:3100 npm run audit:contrast:pages
// Both colour schemes are audited (--scheme=light|dark|both, default both), with no
// stored lamp choice, which exercises the system-default path (AC2).
// Needs the Go API up (AUDIT_API_URL, default http://localhost:8081) and the
// installed Google Chrome (playwright-core, channel "chrome").
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import AxeBuilder from "@axe-core/playwright";
import { resolveTargets } from "../audit-targets.mjs";

const BASE = process.env.AUDIT_BASE_URL ?? "http://localhost:3100";
const here = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.AUDIT_OUT_DIR ?? join(here, "../../../.claude/work/SCRUM-114");
const schemeArg = (process.argv.find((a) => a.startsWith("--scheme=")) ?? "--scheme=both").split("=")[1];
const SCHEMES = schemeArg === "both" ? ["light", "dark"] : [schemeArg];
const VIEWPORTS = [
  { name: "375", width: 375, height: 812 },
  { name: "1440", width: 1440, height: 900 },
];

// Runs inside the page. Returns rows for every visible text node plus
// placeholders; `sel` is a short selector, `grad` marks a gradient base.
function walker() {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (css) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    // canvas premultiplies; unpremultiplied alpha is d[3]/255
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  };
  const over = (f, b) => ({
    r: f.r * f.a + b.r * (1 - f.a),
    g: f.g * f.a + b.g * (1 - f.a),
    b: f.b * f.a + b.b * (1 - f.a),
    a: 1,
  });
  const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => {
    const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (h + 0.05) / (l + 0.05);
  };
  const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const sel = (el) => {
    const cls = (typeof el.className === "string" ? el.className : "").split(/\s+/).filter(Boolean).slice(0, 2).join(".");
    return el.tagName.toLowerCase() + (cls ? "." + cls : "");
  };
  // Resolve the background behind `el`: composite ancestors until opaque.
  // A decorative absolutely-positioned layer (e.g. the torn sticky's clipped bg
  // span, aria-hidden, empty, inset-0) paints behind the text but is a sibling,
  // not an ancestor. Find such a layer under `el`'s ancestors that covers the
  // text box and carries an opaque background.
  function siblingLayer(el) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (let n = el.parentElement, depth = 0; n && depth < 4; n = n.parentElement, depth++) {
      for (const k of n.children) {
        if (k === el || k.contains(el) || k.childElementCount || k.textContent.trim()) continue;
        if (getComputedStyle(k).position !== "absolute") continue;
        // only layers painted before (beneath) the text
        if (!(k.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        const kr = k.getBoundingClientRect();
        if (kr.width === 0 || cx < kr.left || cx > kr.right || cy < kr.top || cy > kr.bottom) continue;
        const c = rgba(getComputedStyle(k).backgroundColor);
        if (c.a >= 1) return c;
      }
    }
    return null;
  }
  function background(el) {
    const layers = [];
    let grad = false;
    for (let n = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== "none" && /gradient/.test(cs.backgroundImage)) grad = true;
      const c = rgba(cs.backgroundColor);
      if (c.a > 0) {
        layers.push(c);
        if (c.a >= 1) break;
      }
    }
    // The sibling layer sits above the ancestors' fill and below the text.
    const sib = siblingLayer(el);
    if (sib) layers.unshift(sib);
    let base = { r: 255, g: 255, b: 255, a: 1 };
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return { color: base, grad };
  }
  const hidden = (el) => {
    for (let n = el; n; n = n.parentElement) {
      if (n.getAttribute("aria-hidden") === "true") return true;
      if (n.classList.contains("sr-only")) return true;
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden") return true;
    }
    const r = el.getBoundingClientRect();
    return r.width === 0 || r.height === 0;
  };
  const rows = [];
  const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let t; (t = tw.nextNode()); ) {
    const text = t.textContent.trim();
    const el = t.parentElement;
    if (!text || !el || seen.has(el) || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
    if (hidden(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const bg = background(el);
    let op = 1;
    for (let n = el; n; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity);
    const fc = rgba(cs.color);
    const fg = over({ ...fc, a: fc.a * op }, bg.color);
    rows.push({
      kind: "text",
      selector: sel(el),
      text: text.slice(0, 40),
      fg: hex(fg),
      bg: hex(bg.color),
      ratio: +ratio(fg, bg.color).toFixed(2),
      grad: bg.grad,
    });
  }
  for (const el of document.querySelectorAll("input, textarea")) {
    if (hidden(el) || !el.placeholder) continue;
    const bg = background(el);
    const fg = over(rgba(getComputedStyle(el, "::placeholder").color), bg.color);
    rows.push({ kind: "placeholder", selector: sel(el), text: el.placeholder.slice(0, 40), fg: hex(fg), bg: hex(bg.color), ratio: +ratio(fg, bg.color).toFixed(2), grad: bg.grad });
  }
  return rows;
}

// Runs in the page for one focused element: outline colour vs surrounding bg.
function focusProbe() {
  const el = document.activeElement;
  if (!el || el === document.body) return null;
  const cs = getComputedStyle(el);
  const cv = document.createElement("canvas");
  cv.width = cv.height = 1;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const rgba = (css) => {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000";
    ctx.fillStyle = css;
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
  const ratio = (a, b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return (h + 0.05) / (l + 0.05); };
  let base = { r: 255, g: 255, b: 255, a: 1 };
  const layers = [];
  for (let n = el.parentElement; n; n = n.parentElement) {
    const c = rgba(getComputedStyle(n).backgroundColor);
    if (c.a > 0) { layers.push(c); if (c.a >= 1) break; }
  }
  for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
  const hasOutline = cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0;
  let op = 1;
  for (let n = el; n; n = n.parentElement) op *= parseFloat(getComputedStyle(n).opacity);
  const oc = rgba(cs.outlineColor);
  const outline = hasOutline ? over({ ...oc, a: oc.a * op }, base) : null;
  return {
    selector: el.tagName.toLowerCase() + (el.name ? `[name=${el.name}]` : ""),
    outline: hasOutline ? `${cs.outlineWidth} ${cs.outlineStyle} ${cs.outlineColor}` : "none",
    outlineRatio: outline ? +ratio(outline, base).toFixed(2) : null,
  };
}

const { project, post } = await resolveTargets();
const routes = [
  ["/", "home"],
  ["/projects", "projects"],
  [`/projects/${project}`, "project detail"],
  ["/blog", "blog index"],
  [`/blog/${post}`, "blog post (heaviest)"],
  ["/about", "about"],
  ["/contact", "contact"],
  ["/this-page-does-not-exist", "404"],
  ["/blog/does-not-exist-404", "404 shell (missing blog slug)"],
  ["/projects/does-not-exist-404", "404 shell (missing project slug)"],
  ["/admin/login", "admin login"],
];

const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];

async function audit(route, label, vp, motion, scheme) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    reducedMotion: motion ? "no-preference" : "reduce",
    colorScheme: scheme,
  });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "networkidle" });
  // AC2: no stored choice, so the system scheme decides.
  const isDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  const schemeOk = isDark === (scheme === "dark");
  // Scroll through so lazy content mounts (Mermaid, images).
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(motion ? 1500 : 400);

  const axe = await new AxeBuilder({ page }).withTags(["wcag2aa"]).withRules(["color-contrast"]).analyze();
  const rows = await page.evaluate(walker);
  const entry = {
    route, label, scheme, schemeOk, viewport: vp.name, motion,
    axeViolations: axe.violations.flatMap((v) => v.nodes.map((n) => ({ selector: n.target.join(" "), summary: n.any?.[0]?.message ?? v.help }))),
    axeIncomplete: axe.incomplete.flatMap((v) => v.nodes.map((n) => ({ selector: n.target.join(" "), summary: n.any?.[0]?.message ?? v.help }))),
    rows,
    hover: [],
    focus: [],
  };

  // Hover pass: every visible link/pill in the first viewport, re-measured.
  entry.hover = await hoverPass(page, vp);

  entry.focus = await focusPass(page);
  results.push(entry);
  await ctx.close();
}

// Hover each link/pill in the viewport and re-measure its own text node colour.
async function hoverPass(page, vp) {
  const out = [];
  const els = page.locator("a:visible, button:visible");
  const n = Math.min(await els.count(), 40);
  for (let i = 0; i < n; i++) {
    const el = els.nth(i);
    const box = await el.boundingBox();
    if (!box || box.y > vp.height || box.y + box.height < 0) continue;
    await el.hover({ timeout: 1000 }).catch(() => {});
    await page.waitForTimeout(260); // longest hover transition is 320ms (duration-lift); hop is 220ms
    const row = await el.evaluate((node) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 1;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      const rgba = (css) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "#000"; ctx.fillStyle = css; ctx.fillRect(0, 0, 1, 1); const d = ctx.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 }; };
      const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
      const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      const lum = (c) => 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
      const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
      if (!node.textContent.trim() || node.getAttribute("aria-hidden") === "true") return null;
      let grad = false;
      const layers = [];
      for (let m = node; m; m = m.parentElement) {
        const cs = getComputedStyle(m);
        if (/gradient/.test(cs.backgroundImage)) grad = true;
        const c = rgba(cs.backgroundColor);
        if (c.a > 0) { layers.push(c); if (c.a >= 1) break; }
      }
      let bg = { r: 255, g: 255, b: 255, a: 1 };
      for (let k = layers.length - 1; k >= 0; k--) bg = over(layers[k], bg);
      const fg = over(rgba(getComputedStyle(node).color), bg);
      const [h, l] = [lum(fg), lum(bg)].sort((x, y) => y - x);
      return { text: node.textContent.trim().slice(0, 30), fg: hex(fg), bg: hex(bg), ratio: +((h + 0.05) / (l + 0.05)).toFixed(2), grad };
    }).catch(() => null);
    if (row) out.push({ selector: `${await el.evaluate((e) => e.tagName.toLowerCase())}[${i}]`, ...row });
  }
  await page.mouse.move(0, 0);
  return out;
}

// Tab into every field on /contact and measure the focus indicator.
async function focusPass(page) {
  const out = [];
  await page.focus("body").catch(() => {});
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(600); // let outline/background transitions settle
    const f = await page.evaluate(focusProbe);
    if (!f) continue;
    out.push(f);
    if (f.selector.startsWith("button") && out.filter((x) => x.selector.startsWith("button")).length > 6) break;
  }
  return out;
}

for (const scheme of SCHEMES) {
  for (const vp of VIEWPORTS) {
    for (const [route, label] of routes) await audit(route, label, vp, false, scheme);
    await audit("/", "home (motion on)", vp, true, scheme);
  }
}

// AC2 regression: a stored choice beats the system setting (lamp persists).
const override = [];
for (const [system, stored] of [["dark", "light"], ["light", "dark"]]) {
  const ctx = await browser.newContext({ colorScheme: system });
  await ctx.addInitScript((v) => localStorage.setItem("theme", v), stored);
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  const dark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
  override.push({ system, stored, ok: dark === (stored === "dark") });
  await ctx.close();
}
await browser.close();

// Regression: on-color surfaces must be MEASURED, not skipped. Dark-mode sticky,
// marker, sticker and polaroid fills (globals.css .dark) are matched by resolved
// background in the walker rows; the dark home page has stickies and stickers,
// so zero matches means the audit lost them (or on-color text was never reached).
const ON_COLOR_BG = new Set(["#e3d58a", "#a9c6e0", "#a8d2b3", "#d9b1c6", "#e6ce6e", "#8fb8db", "#d9a3bf", "#9ccba8", "#c9c2b4", "#e9e4da"]);
const onColorRows = results
  .filter((e) => e.scheme === "dark" && e.route === "/")
  .reduce((n, e) => n + e.rows.filter((r) => ON_COLOR_BG.has(r.bg)).length, 0);

// ---- report ----
let failures = 0;
const md = [`# SCRUM-114 contrast audit (computed styles)`, "", `Base: ${BASE}. Generated ${new Date().toISOString()}. Threshold 4.5:1 text, 3:1 focus.`, ""];
for (const e of results) {
  const bad = e.rows.filter((r) => r.ratio < 4.5 && !r.grad);
  const gradLow = e.rows.filter((r) => r.ratio < 4.5 && r.grad);
  const gradRows = e.rows.filter((r) => r.grad);
  const hoverBad = e.hover.filter((r) => r.ratio < 4.5 && !r.grad);
  const focusBad = e.focus.filter((f) => f.outlineRatio !== null && f.outlineRatio < 3);
  const noFocus = e.focus.filter((f) => f.outline === "none");
  if (!e.schemeOk) failures++;
  failures += bad.length + e.axeViolations.length + hoverBad.length + focusBad.length + noFocus.length;
  md.push(`## ${e.label} (${e.route}) [${e.scheme}] @ ${e.viewport}${e.motion ? " motion on" : ""}`, "");
  md.push(`- axe violations: ${e.axeViolations.length}; axe incomplete: ${e.axeIncomplete.length}; text nodes: ${e.rows.length}; below 4.5 (resolved bg): ${bad.length}; gradient-base rows (verify by eye): ${gradRows.length} (${gradLow.length} below 4.5)`);
  md.push(`- hover rows: ${e.hover.length}, below 4.5: ${hoverBad.length}; focus stops: ${e.focus.length}, indicator < 3:1: ${focusBad.length}, no outline: ${noFocus.length}`, "");
  const table = (rows, cols) => {
    if (!rows.length) return;
    md.push(`| ${cols.join(" | ")} |`, `|${cols.map(() => "---").join("|")}|`);
    for (const r of rows) md.push(`| ${cols.map((c) => String(r[c] ?? "").replace(/\|/g, "/")).join(" | ")} |`);
    md.push("");
  };
  table(e.axeViolations, ["selector", "summary"]);
  table(bad, ["selector", "text", "fg", "bg", "ratio"]);
  table(gradLow, ["selector", "text", "fg", "bg", "ratio"]);
  table(hoverBad, ["selector", "text", "fg", "bg", "ratio"]);
  table(focusBad, ["selector", "outline", "outlineRatio"]);
}
for (const o of override) {
  if (!o.ok) failures++;
  md.push(`- system ${o.system} + stored ${o.stored}: ${o.ok ? "stored choice wins" : "**stored choice ignored**"}`);
}
const onColorOk = !SCHEMES.includes("dark") || onColorRows > 0;
if (!onColorOk) failures++;
md.push(`- on-color text rows measured on dark home: ${onColorRows} ${onColorOk ? "(ok)" : "(**none: audit is not seeing on-color surfaces**)"}`);
md.push(`**${failures === 0 ? "PASS" : "FAIL"}**: ${failures} finding(s).`);
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "contrast.json"), JSON.stringify(results, null, 2));
writeFileSync(join(OUT, "contrast.md"), md.join("\n") + "\n");
console.log(md.join("\n"));
process.exit(failures === 0 ? 0 : 1);
