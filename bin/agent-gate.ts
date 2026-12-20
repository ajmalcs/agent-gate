#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanPath } from "../src/scanner.js";

function resolveRulesDir(): string {
  const candidates = [
    fileURLToPath(new URL("../src/rules", import.meta.url)),
    fileURLToPath(new URL("../../src/rules", import.meta.url)),
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return candidates[0];
}

const rawArgs = process.argv.slice(2);
if (rawArgs.includes("--help") || rawArgs.includes("-h")) {
  console.log("Usage: agent-gate [scan] [target] [--strict] [--json]");
  process.exit(0);
}

const args = rawArgs[0] === "scan" ? rawArgs.slice(1) : rawArgs;
const strict = args.includes("--strict");
const json = args.includes("--json");
const targetArg = args.find((a) => !a.startsWith("--")) ?? ".";
const target = path.resolve(targetArg);
const rulesDir = resolveRulesDir();

const findings = scanPath(target, rulesDir);
const blocking = findings.some((f) => f.severity === "CRITICAL" || f.severity === "HIGH");

if (json) {
  console.log(JSON.stringify({ target, findingCount: findings.length, blocking, findings }, null, 2));
  process.exit(strict && blocking ? 1 : 0);
}

if (findings.length === 0) {
  console.log(`agent-gate: PASS — 0 findings in ${target}`);
  process.exit(0);
}

for (const f of findings) {
  console.log(`[${f.severity}] ${f.ruleId} — ${f.file}:${f.line} — ${f.description}`);
  console.log(`  remediation: ${f.remediation}`);
}

console.log(`\nagent-gate: ${findings.length} finding(s) detected.`);
process.exit(strict && blocking ? 1 : 0);
