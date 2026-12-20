#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scanPath } from "../src/scanner.js";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const targetArg = args.find((a) => !a.startsWith("--")) ?? ".";
const target = path.resolve(targetArg);
const rulesDir = fileURLToPath(new URL("../src/rules", import.meta.url));

const findings = scanPath(target, rulesDir);

if (findings.length === 0) {
  console.log(`agent-gate: PASS — 0 findings in ${target}`);
  process.exit(0);
}

for (const f of findings) {
  console.log(`[${f.severity}] ${f.ruleId} — ${f.file}:${f.line} — ${f.description}`);
  console.log(`  remediation: ${f.remediation}`);
}

const blocking = findings.some((f) => f.severity === "CRITICAL" || f.severity === "HIGH");
console.log(`\nagent-gate: ${findings.length} finding(s) detected.`);
process.exit(strict && blocking ? 1 : 0);
