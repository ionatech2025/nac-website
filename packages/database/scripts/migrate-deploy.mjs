/**
 * Apply pending Prisma migrations.
 * Loads repo-root `.env` when present (local); on Vercel uses injected env.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const rootEnv = resolve(pkgRoot, "../../.env");
const args = existsSync(rootEnv)
  ? ["dotenv", "-e", rootEnv, "--", "prisma", "migrate", "deploy"]
  : ["prisma", "migrate", "deploy"];

const result = spawnSync("npx", args, {
  cwd: pkgRoot,
  stdio: "inherit",
  shell: true,
  env: process.env,
});

process.exit(result.status ?? 1);
