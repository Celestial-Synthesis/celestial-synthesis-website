import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { run } from "./lib/run.mjs";
import { auditBase as base, auditOutput, auditPaths, requireDevelopmentAudit } from "./lib/dev-audit.mjs";

requireDevelopmentAudit();
const url = new URL(base);
if (
  !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
  !["http:", "https:"].includes(url.protocol)
) {
  throw new Error(
    "Snapshot audits only accept loopback URLs. Use the upstream geo CLI for public sites.",
  );
}
async function capture(path) {
  const target = new URL(path, base);
  if (target.origin !== url.origin)
    throw new Error("Snapshot requests must stay on the local origin.");
  const response = await fetch(target, {
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 5_000_000) throw new Error(`Audit response too large: ${path}`);
    chunks.push(chunk);
  }
  return {
    path,
    status: response.status,
    text: Buffer.concat(chunks).toString("utf8"),
    headers: Object.fromEntries(response.headers),
  };
}
const paths = await auditPaths();
const resources = {};
for (const path of [
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/.well-known/ai.txt",
  "/ai/summary.json",
  "/ai/faq.json",
  "/ai/service.json",
])
  resources[path] = await capture(path);
const pages = [];
for (const path of paths) {
  const page = await capture(path);
  if (page.status !== 200) throw new Error(`${path}: HTTP ${page.status}`);
  pages.push(page);
}
const snapshot = resolve(auditOutput, "geo-snapshot.json");
const output = resolve(auditOutput, "geo.json");
await mkdir(auditOutput, { recursive: true });
await writeFile(snapshot, JSON.stringify({ base, resources, pages }));
await run("uv", [
  "run",
  "--project",
  "tools/audits",
  "--locked",
  "python",
  "tools/audits/geo-snapshot.py",
  snapshot,
  output,
]);
console.log(`GEO report: ${output}`);
