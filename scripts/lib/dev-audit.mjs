import { mkdir, readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

export function requireDevelopmentAudit() {
  if (process.env.NODE_ENV === "production")
    throw new Error(
      "Audit tools are development-only. Run them outside the production app.",
    );
}
export const auditOutput = resolve(
  process.env.AUDIT_OUTPUT_DIR || ".audit-output",
);
export const auditBase = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
export async function auditEnvironment() {
  requireDevelopmentAudit();
  let content;
  try {
    content = await readFile(".env.audit", "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    content = `AUDIT_DB_ROOT_PASSWORD=${randomBytes(24).toString("hex")}\nAUDIT_DB_PASSWORD=${randomBytes(24).toString("hex")}\nAUDIT_LOGIN_PASSWORD=${randomBytes(24).toString("hex")}\n`;
    await writeFile(".env.audit", content, { mode: 0o600, flag: "wx" });
  }
  await mkdir(auditOutput, { recursive: true });
  return parseEnv(content);
}
export async function auditPaths(base = auditBase, selection = process.env.AUDIT_PATHS) {
  let paths = selection?.split(",").map((path) => path.trim());
  if (!paths) {
    const response = await fetch(`${base}/sitemap.xml`, {
      redirect: "error",
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok)
      throw new Error(`Sitemap returned ${response.status}. Start the production Nuxt server first.`);
    paths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, location]) => new URL(location.trim()).pathname,
    );
  }
  if (!paths.length || paths.some((path) => !path.startsWith("/") ||
    new URL(path, base).origin !== new URL(base).origin)) {
    throw new Error("Audits require one or more same-origin paths beginning with /.");
  }
  return [...new Set(paths)];
}
