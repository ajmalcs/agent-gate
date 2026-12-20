import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export interface Rule {
  id: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  pattern: string;
  remediation: string;
}

export interface Finding {
  ruleId: string;
  severity: Rule["severity"];
  description: string;
  remediation: string;
  file: string;
  line: number;
  match: string;
}

export function loadRules(rulesDir: string): Rule[] {
  if (!fs.existsSync(rulesDir)) return [];
  const rules: Rule[] = [];
  for (const entry of fs.readdirSync(rulesDir)) {
    if (!entry.endsWith(".yaml") && !entry.endsWith(".yml")) continue;
    const raw = fs.readFileSync(path.join(rulesDir, entry), "utf-8");
    const parsed = parse(raw);
    if (Array.isArray(parsed?.rules)) {
      rules.push(...(parsed.rules as Rule[]));
    }
  }
  return rules;
}

function collectFiles(target: string): string[] {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const files: string[] = [];
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "dist") continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) files.push(...collectFiles(full));
    else files.push(full);
  }
  return files;
}

export function scanPath(target: string, rulesDir: string): Finding[] {
  const rules = loadRules(rulesDir);
  const files = collectFiles(target);
  const findings: Finding[] = [];

  for (const file of files) {
    let content = "";
    try {
      content = fs.readFileSync(file, "utf-8");
    } catch {
      continue;
    }
    const lines = content.split(/\r?\n/);
    for (const rule of rules) {
      const regex = new RegExp(rule.pattern, "i");
      lines.forEach((line, idx) => {
        const m = line.match(regex);
        if (m) {
          findings.push({
            ruleId: rule.id,
            severity: rule.severity,
            description: rule.description,
            remediation: rule.remediation,
            file,
            line: idx + 1,
            match: m[0],
          });
        }
      });
    }
  }
  return findings;
}
