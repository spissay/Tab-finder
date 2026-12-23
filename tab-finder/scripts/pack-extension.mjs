import { mkdir, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const outDir = path.join(root, "public");
const zipPath = path.join(outDir, "tab-finder-extension.zip");

await mkdir(outDir, { recursive: true });
await rm(zipPath, { force: true });

const result = spawnSync("zip", ["-r", zipPath, ".", "-x", "*.DS_Store"], {
  cwd: path.join(root, "extension"),
  stdio: "inherit",
});

if (result.status !== 0) {
  console.error("pack-extension: zip failed");
  process.exit(result.status ?? 1);
}

console.log("pack-extension: wrote public/tab-finder-extension.zip");
