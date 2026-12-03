/**
 * Apply pending Prisma migrations.
 * Loads repo-root `.env` when present (local); on Vercel uses injected env.
 *
 * Uses an args array without shell interpolation so Windows paths with spaces
 * (e.g. `01. iONA`) are passed intact to dotenv-cli.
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

const npx = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(npx, args, {
  cwd: pkgRoot,
  stdio: "inherit",
  env: process.env,
  // Do not use shell:true — it breaks absolute .env paths that contain spaces.
});

if (result.error) {
  console.error(result.error);
  process.exit(1);
}

process.exit(result.status ?? 1);
