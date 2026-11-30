import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { run } from "./lib/run.mjs";
import { auditOutput, auditPaths, requireDevelopmentAudit } from "./lib/dev-audit.mjs";

requireDevelopmentAudit();
const paths = await auditPaths();
await run(process.execPath, [
  "tools/audits/node_modules/@unlighthouse/cli/bin/unlighthouse-ci.mjs",
  "--config-file",
  "unlighthouse.config.mjs",
  "--urls",
  paths.join(","),
]);

// Unlighthouse can skip null scores in its budget assertion after a browser error.
const report = JSON.parse(await readFile(join(auditOutput, "unlighthouse", "ci-result.json"), "utf8"));
const scores = new Map(report.routes.map((route) => [route.path, route.categories.seo?.score]));
const failedPaths = paths.filter((path) => scores.get(path) !== 1);
if (failedPaths.length)
  throw new Error(`Unlighthouse did not report SEO 100/100 for ${failedPaths.join(", ")}. Inspect the route reports.`);
console.log(`Verified SEO 100/100 on all ${paths.length} audited routes.`);
