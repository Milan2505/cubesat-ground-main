import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const testFiles = readdirSync(resolve(projectRoot, "tests/unit"))
  .filter((name) => name.endsWith(".test.js"))
  .map((name) => `tests/unit/${name}`);

if (testFiles.length === 0) {
  throw new Error("No unit test files found in tests/unit");
}

const result = spawnSync(
  process.execPath,
  ["--experimental-test-coverage", "--test", ...testFiles],
  { cwd: projectRoot, encoding: "utf8" },
);

if (result.stdout) process.stdout.write(result.stdout);
if (result.stderr) process.stderr.write(result.stderr);
if (result.error) throw result.error;
if (result.status !== 0) {
  process.exitCode = result.status ?? 1;
} else {
  const match = result.stdout.match(/all files\s+\|\s+([\d.]+)\s*\|/i);
  if (!match) {
    throw new Error("Could not read the total line coverage from Node.js output");
  }

  mkdirSync(resolve(projectRoot, "coverage"), { recursive: true });
  writeFileSync(
    resolve(projectRoot, "coverage/coverage-summary.json"),
    `${JSON.stringify({ total: { lines: { pct: Number(match[1]) } } }, null, 2)}\n`,
  );
}
