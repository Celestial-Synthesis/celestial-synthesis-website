import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join, basename } from "node:path";
import { chromium } from "@playwright/test";
import { auditBase as base, auditPaths, auditOutput, requireDevelopmentAudit } from "./lib/dev-audit.mjs";

requireDevelopmentAudit();

// This audit tool is downloaded into npm's cache, not the production dependencies.
const version = "13.6.0";
const output = resolve(
  process.env.LIGHTHOUSE_OUTPUT_DIR ||
    join(auditOutput, "performance"),
);
const runs = Number(process.env.LIGHTHOUSE_RUNS || 1);
if (!Number.isInteger(runs) || runs < 1 || runs > 10)
  throw new Error("LIGHTHOUSE_RUNS must be an integer from 1 to 10.");
const devices = (process.env.LIGHTHOUSE_DEVICES || "mobile,desktop")
  .split(",")
  .map((value) => value.trim());
if (devices.some((device) => !["mobile", "desktop"].includes(device)))
  throw new Error("LIGHTHOUSE_DEVICES must contain mobile and/or desktop.");
const chromePath = process.env.CHROME_PATH || chromium.executablePath();
if (!existsSync(chromePath))
  throw new Error(
    "Chrome is missing. Run npx playwright install chromium or set CHROME_PATH.",
  );
const paths = await auditPaths(base, process.env.LIGHTHOUSE_PATHS || process.env.AUDIT_PATHS);
await mkdir(output, { recursive: true });
const records = [];
if (process.env.LIGHTHOUSE_APPEND === "true") {
  const previous = JSON.parse(
    await readFile(join(output, "summary.json"), "utf8"),
  );
  if (previous.base !== base || previous.lighthouseVersion !== version)
    throw new Error("Append requires the same website and Lighthouse version.");
  records.push(...previous.records);
}
const median = (values) => {
  const sorted = values
    .filter((value) => typeof value === "number")
    .sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const metricIds = [
  "first-contentful-paint",
  "largest-contentful-paint",
  "total-blocking-time",
  "cumulative-layout-shift",
  "speed-index",
];
const categoryIds = ["performance", "accessibility", "best-practices", "seo"];

async function saveSummary() {
  const groups = [
    ...new Map(
      records.map((record) => [
        JSON.stringify([record.path, record.device]),
        { path: record.path, device: record.device },
      ]),
    ).values(),
  ];
  const results = groups
    .map(({ path, device }) => {
      const samples = records.filter(
        (record) => record.path === path && record.device === device,
      );
      if (!samples.length) return null;
      const scores = Object.fromEntries(
        categoryIds.map(
          (category) => [
            category,
            median(samples.map((sample) => sample.scores[category])),
          ],
        ),
      );
      const metrics = Object.fromEntries(
        metricIds.map((id) => [
          id,
          median(samples.map((sample) => sample.metrics[id])),
        ]),
      );
      return {
        path,
        device,
        samples: samples.length,
        scores,
        metrics,
        reports: samples.map(({ html, json }) => ({ html, json })),
      };
    })
    .filter(Boolean);
  const summary = {
    base,
    lighthouseVersion: version,
    generatedAt: new Date().toISOString(),
    requestedRunsPerPageAndDevice: runs,
    methodology:
      "Sequential Lighthouse lab audits; fresh browser storage; default simulated mobile and desktop presets. Scores are medians when repeated; sample counts are reported per page/device. Local hosting does not measure production network latency or real-user Core Web Vitals.",
    results,
    records,
  };
  await writeFile(
    join(output, "summary.json"),
    JSON.stringify(summary, null, 2),
  );
  const score = (value) =>
    `<span class="score ${value >= 90 ? "good" : value >= 50 ? "average" : "poor"}">${value ?? "—"}</span>`;
  const rows = results
    .map(
      (result) =>
        `<tr><th>${escape(result.path)}</th><td>${result.device}</td><td>${result.samples}</td>${Object.values(
          result.scores,
        )
          .map(score)
          .map((value) => `<td>${value}</td>`)
          .join(
            "",
          )}<td>${((result.metrics["largest-contentful-paint"] || 0) / 1000).toFixed(2)} s</td><td>${Math.round(result.metrics["total-blocking-time"] || 0)} ms</td><td>${(result.metrics["cumulative-layout-shift"] || 0).toFixed(3)}</td><td>${result.reports.map((report, index) => `<a href="${escape(report.html)}">Run ${index + 1}</a>`).join(" · ")}</td></tr>`,
    )
    .join("");
  await writeFile(
    join(output, "index.html"),
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Celestial Synthesis Lighthouse audit</title><style>body{font:15px/1.6 system-ui;margin:32px;color:#202b32;background:#fafafa}h1{letter-spacing:-.04em}p{max-width:90ch}.table{overflow:auto}table{border-collapse:collapse;background:white;width:100%;font-variant-numeric:tabular-nums}td,th{padding:12px;text-align:left;border-bottom:1px solid #e0e3e5}th:first-child{max-width:420px;overflow-wrap:anywhere}.score{font-weight:700}.good{color:#176940}.average{color:#946000}.poor{color:#b22723}a{color:#284f42}</style><h1>Celestial Synthesis Lighthouse audit</h1><p>${escape(base)} · Lighthouse ${version} · ${records.length} audited samples</p><p>Local lab measurements using simulated mobile and desktop profiles, run sequentially in clean browser sessions. Production hosting and real-user results can differ. Repeated scores use the median.</p><div class="table"><table><thead><tr><th>Page</th><th>Device</th><th>Samples</th><th>Performance</th><th>Accessibility</th><th>Best practices</th><th>SEO</th><th>LCP</th><th>TBT</th><th>CLS</th><th>Full report</th></tr></thead><tbody>${rows}</tbody></table></div></html>`,
  );
  return results;
}

for (const path of paths) {
  const url = new URL(path, `${base}/`).href;
  const slug = path === "/" ? "home" : path.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").slice(0, 60) || "page";
  const pathId = createHash("sha256").update(path).digest("hex").slice(0, 12);
  for (const device of devices) {
    const priorRuns = Math.max(
      0,
      ...records
        .filter((record) => record.path === path && record.device === device)
        .map((record) => record.run),
    );
    for (let run = 1; run <= runs; run++) {
      const auditRun = priorRuns + run;
      console.log(`Auditing ${device} ${path} (run ${run}/${runs})`);
      const name = `${slug}-${pathId}-${device}-${auditRun}`;
      const prefix = join(output, name);
      const args = [
        "exec",
        "--yes",
        `--package=lighthouse@${version}`,
        "--",
        "lighthouse",
        url,
        "--quiet",
        "--no-enable-error-reporting",
        "--chrome-flags=--headless=new --no-sandbox",
        "--only-categories=performance,accessibility,best-practices,seo",
        "--throttling-method=simulate",
        "--output=html",
        "--output=json",
        `--output-path=${prefix}`,
      ];
      if (device === "desktop") args.push("--preset=desktop");
      if (process.env.LIGHTHOUSE_SAVE_ASSETS === "true")
        args.push("--save-assets");
      const { code, log } = await new Promise((resolve, reject) => {
        const child = spawn(
          process.platform === "win32" ? "npm.cmd" : "npm",
          args,
          {
            env: { ...process.env, CHROME_PATH: chromePath },
            stdio: ["ignore", "pipe", "pipe"],
          },
        );
        let log = "";
        for (const stream of [child.stdout, child.stderr])
          stream.on("data", (chunk) => {
            log = (log + chunk).slice(-12000);
          });
        child.once("error", reject);
        child.once("close", (code) => resolve({ code, log }));
      });
      await writeFile(`${prefix}.log`, log);
      if (code !== 0)
        throw new Error(`Lighthouse failed (${code}): ${log.slice(-2000)}`);
      const json = `${name}.report.json`;
      const html = `${name}.report.html`;
      const report = JSON.parse(await readFile(join(output, json), "utf8"));
      if (report.runtimeError)
        throw new Error(`${path}: ${report.runtimeError.message}`);
      if (report.finalDisplayedUrl !== url)
        throw new Error(`${path}: Lighthouse audited ${report.finalDisplayedUrl} instead of ${url}.`);
      if (categoryIds.some((category) => !Number.isFinite(report.categories?.[category]?.score)))
        throw new Error(`${path}: Lighthouse did not score all four categories.`);
      const scores = Object.fromEntries(
        categoryIds.map((category) => [
          category,
          Math.round(report.categories[category].score * 100),
        ]),
      );
      const metrics = Object.fromEntries(
        metricIds.map((id) => [id, report.audits[id]?.numericValue ?? null]),
      );
      const performanceIds = new Set(
        report.categories.performance.auditRefs.map((audit) => audit.id),
      );
      const findings = Object.values(report.audits)
        .filter(
          (audit) =>
            performanceIds.has(audit.id) &&
            typeof audit.score === "number" &&
            audit.score < 1 &&
            !metricIds.includes(audit.id),
        )
        .map((audit) => ({
          id: audit.id,
          title: audit.title,
          value: audit.displayValue,
          metricSavings: audit.metricSavings,
          details: audit.details,
        }));
      records.push({
        path,
        device,
        run: auditRun,
        scores,
        metrics,
        findings,
        warnings: report.runWarnings,
        settings: report.configSettings,
        environment: report.environment,
        html: basename(html),
        json: basename(json),
      });
      await saveSummary();
      console.log(
        JSON.stringify({
          path,
          device,
          run,
          scores,
          lcpMs: Math.round(metrics["largest-contentful-paint"]),
          cls: metrics["cumulative-layout-shift"],
        }),
      );
    }
  }
}
console.log(`Reports: ${join(output, "index.html")}`);
