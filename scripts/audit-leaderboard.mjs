import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const cliBin = path.join(rootDir, "dist", "bin", "agent-gate.js");
const leaderboardPath = path.join(rootDir, "LEADERBOARD.md");

const TARGETS = [
  {
    label: "modelcontextprotocol/servers (src/filesystem)",
    repo: "https://github.com/modelcontextprotocol/servers.git",
    subpath: "src/filesystem",
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem",
  },
  {
    label: "modelcontextprotocol/servers (src/fetch)",
    repo: "https://github.com/modelcontextprotocol/servers.git",
    subpath: "src/fetch",
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch",
  },
  {
    label: "modelcontextprotocol/servers (src/git)",
    repo: "https://github.com/modelcontextprotocol/servers.git",
    subpath: "src/git",
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/git",
  },
  {
    label: "modelcontextprotocol/servers (src/memory)",
    repo: "https://github.com/modelcontextprotocol/servers.git",
    subpath: "src/memory",
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/memory",
  },
  {
    label: "modelcontextprotocol/servers (src/everything)",
    repo: "https://github.com/modelcontextprotocol/servers.git",
    subpath: "src/everything",
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/everything",
  },
];

const SEVERITY_ORDER = ["NONE", "LOW", "MEDIUM", "HIGH", "CRITICAL"];

function gradeFromFindings(findings) {
  const critical = findings.filter((f) => f.severity === "CRITICAL").length;
  const high = findings.filter((f) => f.severity === "HIGH").length;
  if (findings.length === 0) return "A";
  if (critical === 0 && high === 0) return "B";
  if (critical === 0 && high <= 2) return "C";
  return "F";
}

function highestSeverity(findings) {
  let maxIdx = 0;
  for (const f of findings) {
    const idx = SEVERITY_ORDER.indexOf(f.severity);
    if (idx > maxIdx) maxIdx = idx;
  }
  return SEVERITY_ORDER[maxIdx];
}

function scanTarget(targetPath) {
  const stdout = execFileSync(process.execPath, [cliBin, "scan", targetPath, "--json"], {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  return JSON.parse(stdout);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-gate-audit-"));
const cloned = new Map();
const rows = [];

try {
  for (const target of TARGETS) {
    let repoDir = cloned.get(target.repo);
    if (!repoDir) {
      repoDir = path.join(tmpDir, `repo-${cloned.size}`);
      execFileSync("git", ["clone", "--depth", "1", "--quiet", target.repo, repoDir], {
        stdio: "ignore",
      });
      cloned.set(target.repo, repoDir);
    }

    const scanPath = path.join(repoDir, target.subpath);
    if (!fs.existsSync(scanPath)) {
      console.log(`Skipping missing subpath: ${target.label}`);
      continue;
    }

    const result = scanTarget(scanPath);
    const grade = gradeFromFindings(result.findings);
    const severity = highestSeverity(result.findings);
    const rulesHit = [...new Set(result.findings.map((f) => f.ruleId))].sort().join(", ") || "—";

    rows.push({
      label: target.label,
      url: target.url,
      grade,
      count: result.findingCount,
      severity,
      rulesHit,
    });
  }
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

if (rows.length === 0) {
  console.error("No public MCP targets were scanned.");
  process.exit(1);
}

const dateStamp = new Date().toISOString().slice(0, 10);
const tableLines = rows.map(
  (r) =>
    `| [\`${r.label}\`](${r.url}) | **${r.grade}** | ${r.count} | ${r.severity} | ${r.rulesHit} |`,
);

const bodyWithoutDate = [
  "| Target | Grade | Findings | Highest Severity | Rules Triggered |",
  "| --- | :---: | ---: | :---: | --- |",
  ...tableLines,
].join("\n");

if (fs.existsSync(leaderboardPath)) {
  const existing = fs.readFileSync(leaderboardPath, "utf-8");
  if (existing.includes(bodyWithoutDate)) {
    console.log("Leaderboard scan rows unchanged — skipping rewrite.");
    process.exit(0);
  }
}

const markdown = [
  "# agent-gate Trust Index",
  "",
  "Automated daily offline static scan of public MCP server packages (06:00 UTC).",
  "",
  `Last updated: \`${dateStamp}\``,
  "",
  bodyWithoutDate,
  "",
  "### Grade Scale",
  "- **A**: 0 findings",
  "- **B**: `LOW` / `MEDIUM` findings only",
  "- **C**: 1–2 `HIGH` findings, 0 `CRITICAL`",
  "- **F**: Any `CRITICAL` finding or 3+ `HIGH` findings",
  "",
].join("\n");

fs.writeFileSync(leaderboardPath, markdown, "utf-8");
console.log(`Updated LEADERBOARD.md with ${rows.length} audited targets.`);
