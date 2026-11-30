import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { setTimeout } from "node:timers/promises";
import { auditEnvironment, auditOutput } from "./lib/dev-audit.mjs";

const env = await auditEnvironment();
const target = process.env.SEO_CRAWL_URL || "http://host.docker.internal:3000/";
if (!/^http:\/\/host\.docker\.internal:\d+\/$/.test(target))
  throw new Error("Local crawler expects the Docker host app URL.");
let cookie = "";
async function request(path, fields) {
  const response = await fetch(`http://127.0.0.1:9003${path}`, {
    redirect: "manual",
    signal: AbortSignal.timeout(30000),
    headers: cookie ? { Cookie: cookie } : {},
    ...(fields ? { method: "POST", body: new URLSearchParams(fields) } : {}),
  });
  const cookies = response.headers.getSetCookie();
  if (cookies.length)
    cookie = cookies.map((value) => value.split(";")[0]).join("; ");
  return { response, html: await response.text() };
}
const credentials = {
  email: "audit@celestial.example",
  password: env.AUDIT_LOGIN_PASSWORD,
};
let login = await request("/signin", credentials);
if (login.response.status !== 303)
  login = await request("/signup", credentials);
if (login.response.status !== 303)
  throw new Error("Could not sign in to local SEOnaut.");
const statePath = resolve(".audit-output/seonaut-project.json");
let pid;
try {
  const state = JSON.parse(await readFile(statePath, "utf8"));
  if (state.target === target) pid = state.pid;
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
if (!pid) {
  const added = await request("/project/add", {
    url: target,
    include_noindex: "true",
    check_external_links: "false",
    crawl_sitemap: "false",
  });
  if (added.response.status !== 303)
    throw new Error("SEOnaut rejected local project.");
  const home = await request("/");
  pid = Math.max(
    ...[...home.html.matchAll(/\?pid=(\d+)/g)].map((match) => Number(match[1])),
  );
  if (!Number.isFinite(pid)) throw new Error("Cannot find SEOnaut project.");
  await mkdir(dirname(statePath), { recursive: true });
  await writeFile(statePath, JSON.stringify({ pid, target }));
}
if (!process.argv.includes("--export-only")) {
  await request(`/crawl/start?pid=${pid}`);
  console.log(
    "SEOnaut is crawling the local app (external links and production sitemap crawling disabled).",
  );
  const deadline = Date.now() + 15 * 60 * 1000;
  while (true) {
    const live = await request(`/crawl/live?pid=${pid}`);
    if (
      live.response.status === 303 &&
      live.response.headers.get("location")?.startsWith("/dashboard")
    )
      break;
    if (Date.now() > deadline)
      throw new Error(
        `Crawl still running; inspect http://localhost:9003/crawl/live?pid=${pid}`,
      );
    await setTimeout(3000);
  }
}
for (const [route, file] of [
  ["dashboard", "dashboard.html"],
  ["issues", "issues.html"],
  ["export/csv", "pages.csv"],
]) {
  const result = await request(`/${route}?pid=${pid}`);
  if (result.response.status !== 200)
    throw new Error(`SEOnaut export failed: ${route}`);
  await writeFile(resolve(auditOutput, `seonaut-${file}`), result.html);
  if (route === "issues") {
    const codes = [
      ...new Set(
        [...result.html.matchAll(/&(?:amp;)?eid=([A-Z_]+)/g)].map(
          (match) => match[1],
        ),
      ),
    ];
    for (const code of codes) {
      const csv = await request(`/export/csv?pid=${pid}&eid=${code}`);
      if (csv.response.status !== 200) throw new Error(`Cannot export ${code}`);
      await writeFile(resolve(auditOutput, `seonaut-${code}.csv`), csv.html);
    }
    for (const file of await readdir(auditOutput)) {
      const code = /^seonaut-([A-Z_]+)\.csv$/.exec(file)?.[1];
      if (code && !codes.includes(code)) await unlink(resolve(auditOutput, file));
    }
  }
}
console.log(
  `SEOnaut reports: ${auditOutput}; dashboard http://localhost:9003/dashboard?pid=${pid}`,
);
console.log(
  "Local HTTP and production-canonical differences are expected. Recheck deployment-only findings on the public domain.",
);
