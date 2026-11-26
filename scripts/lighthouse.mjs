// Lighthouse (mobile preset, simulated slow 4G) x3 per page; reports the
// median Performance, the min Accessibility and LCP/TBT/CLS.
// MUST run against a production build:
//   npm run build && (preview_start "frontend-prod" -> http://localhost:3100)
//   LH_BASE_URL=http://localhost:3100 npm run audit:lighthouse
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { resolveTargets } from "./audit-targets.mjs";

const BASE = process.env.LH_BASE_URL ?? "http://localhost:3100";
const RUNS = Number(process.env.LH_RUNS ?? 3);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

const { post } = await resolveTargets();
const pages = [
  ["home", "/"],
  ["projects", "/projects"],
  [`blog-${post}`, `/blog/${post}`],
];
mkdirSync(".lighthouse", { recursive: true });

let failed = false;
console.log("| page | perf (median) | a11y (min) | LCP s | TBT ms | CLS | report |");
console.log("|---|---|---|---|---|---|---|");
for (const [name, path] of pages) {
  const runs = [];
  for (let n = 1; n <= RUNS; n++) {
    const out = `.lighthouse/${name}-${n}`;
    execFileSync(
      "npx",
      [
        "--yes", "lighthouse@12", BASE + path,
        "--only-categories=performance,accessibility",
        "--form-factor=mobile", "--screenEmulation.mobile=true",
        "--throttling-method=simulate",
        '--chrome-flags=--headless=new',
        "--output=json", "--output=html", `--output-path=${out}`,
        "--quiet",
      ],
      { stdio: "inherit" },
    );
    const j = JSON.parse(readFileSync(`${out}.report.json`, "utf8"));
    runs.push({
      perf: Math.round(j.categories.performance.score * 100),
      a11y: Math.round(j.categories.accessibility.score * 100),
      lcp: j.audits["largest-contentful-paint"].numericValue / 1000,
      tbt: j.audits["total-blocking-time"].numericValue,
      cls: j.audits["cumulative-layout-shift"].numericValue,
      out,
    });
  }
  const perf = median(runs.map((r) => r.perf));
  const a11y = Math.min(...runs.map((r) => r.a11y));
  const mid = runs.find((r) => r.perf === perf);
  if (perf < 90 || a11y < 90) failed = true;
  console.log(
    `| ${path} | ${perf} | ${a11y} | ${mid.lcp.toFixed(2)} | ${Math.round(mid.tbt)} | ${mid.cls.toFixed(3)} | ${mid.out}.report.html |`,
  );
}
process.exit(failed ? 1 : 0);
