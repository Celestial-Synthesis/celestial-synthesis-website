import { run } from "./lib/run.mjs";
import { auditEnvironment } from "./lib/dev-audit.mjs";
await auditEnvironment();
const args = [
  "compose",
  "--env-file",
  ".env.audit",
  "-f",
  "compose.audit.yaml",
];
const action = process.argv[2] || "up";
if (action === "down") await run("docker", [...args, "down"]);
else if (action === "status") await run("docker", [...args, "ps"]);
else {
  await run("docker", [...args, "up", "-d", "--wait"]);
  console.log(
    "Development-only SEOnaut: http://localhost:9003/ (database is private).",
  );
}
