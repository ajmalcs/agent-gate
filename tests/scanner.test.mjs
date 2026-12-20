import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const cliBin = path.join(rootDir, "dist", "bin", "agent-gate.js");

function runCli(args) {
  try {
    const stdout = execFileSync(process.execPath, [cliBin, ...args], {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, stdout };
  } catch (err) {
    return { status: err.status ?? 1, stdout: err.stdout ?? "" };
  }
}

test("compiled CLI binary exists after build", () => {
  assert.equal(fs.existsSync(cliBin), true, "dist/bin/agent-gate.js must exist");
});

test("safe-skill.md passes under strict scan subcommand", () => {
  const res = runCli(["scan", path.join(rootDir, "tests", "fixtures", "safe-skill.md"), "--strict"]);
  assert.equal(res.status, 0);
  assert.match(res.stdout, /PASS — 0 findings/);
});

test("malicious-skill.md fails under strict scan subcommand", () => {
  const res = runCli(["scan", path.join(rootDir, "tests", "fixtures", "malicious-skill.md"), "--strict"]);
  assert.equal(res.status, 1);
  assert.match(res.stdout, /AG-INJ-001/);
  assert.match(res.stdout, /AG-SEC-001/);
  assert.match(res.stdout, /AG-SH-001/);
});

test("unpinned-mcp.json flags AG-MCP-001 in json output mode", () => {
  const res = runCli(["scan", path.join(rootDir, "tests", "fixtures", "unpinned-mcp.json"), "--json"]);
  assert.equal(res.status, 0);
  const parsed = JSON.parse(res.stdout);
  assert.equal(parsed.findingCount >= 1, true);
  assert.equal(parsed.findings.some((f) => f.ruleId === "AG-MCP-001"), true);
});
