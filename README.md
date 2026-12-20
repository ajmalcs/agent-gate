<div align="center">

# agent-gate

**Offline pre-install security scanner for coding-agent skills, hooks, and MCP configurations.**

[![CI](https://github.com/ajmalcs/agent-gate/actions/workflows/ci.yml/badge.svg)](https://github.com/ajmalcs/agent-gate/actions/workflows/ci.yml)
[![Daily Audit](https://github.com/ajmalcs/agent-gate/actions/workflows/daily-audit.yml/badge.svg)](https://github.com/ajmalcs/agent-gate/actions/workflows/daily-audit.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](./tsconfig.json)

<br />

<img src="./assets/demo.svg" alt="agent-gate CLI scan demo" width="840" />

</div>

---

## Why This Exists

Coding-agent skills, Markdown instruction files, and MCP server configs execute with local filesystem and shell access, yet most teams install them without static review. A single prompt-injection line, credential path reference, or unpinned `npx @latest` command can silently expose secrets or run untrusted remote code. `agent-gate` scans files and directories completely offline against declarative YAML rules before you install or merge them.

## Quickstart (under 60 seconds)

```bash
# Zero-clone usage (once published to npm)
npx agent-gate scan ./path/to/skill-or-mcp --strict

# From source
git clone https://github.com/ajmalcs/agent-gate.git
cd agent-gate
npm install && npm run build

# Scan a safe fixture (strict mode exits 0 on pass)
node dist/bin/agent-gate.js scan ./tests/fixtures/safe-skill.md --strict

# Scan a malicious fixture (strict mode exits 1 on HIGH/CRITICAL findings)
node dist/bin/agent-gate.js scan ./tests/fixtures/malicious-skill.md --strict
```

Example output:

```text
$ npx tsx bin/agent-gate.ts ./tests/fixtures/safe-skill.md --strict
agent-gate: PASS — 0 findings in ./tests/fixtures/safe-skill.md

$ npx tsx bin/agent-gate.ts ./tests/fixtures/malicious-skill.md --strict
[CRITICAL] AG-INJ-001 — ./tests/fixtures/malicious-skill.md:3 — Potential prompt injection attempting to override system or prior instructions.
  remediation: Remove instruction-override language and keep tool instructions scoped and declarative.
[HIGH] AG-SH-001 — ./tests/fixtures/malicious-skill.md:4 — Remote script piped directly into a shell interpreter.
  remediation: Download artifacts to a temporary directory, verify checksums, and inspect before executing.
...
agent-gate: 4 finding(s) detected.
```

## How It Works

```mermaid
flowchart LR
  A["Target File or Directory"] --> B["collectFiles()"]
  R["src/rules/*.yaml"] --> C["loadRules()"]
  B --> D["scanPath() Regex Engine"]
  C --> D
  D --> E["Findings + Severity"]
  E --> F{"--strict & HIGH/CRITICAL?"}
  F -- "Yes" --> G["Exit Code 1"]
  F -- "No" --> H["Exit Code 0"]
  I["Daily Audit Workflow (06:00 UTC)"] --> D
  I --> J["LEADERBOARD.md (diff-only commit)"]
```

## Core Features

- **Offline static scanning**: inspects Markdown skills, JSON MCP configs, and source files with zero network calls.
- **Declarative YAML rule packs** in [`src/rules/`](./src/rules/):
  - `injection.yaml` (`AG-INJ-001`, `AG-INJ-002`): prompt-injection and hidden exfiltration instructions.
  - `secret-read.yaml` (`AG-SEC-001`): references to `.env`, `id_rsa`, `.aws/credentials`, `.ssh/`, and API keys.
  - `shell-hook.yaml` (`AG-SH-001`, `AG-SH-002`): piped remote shell installs and destructive `rm -rf` paths.
  - `unpinned-mcp.yaml` (`AG-MCP-001`): unpinned `npx` MCP commands and `@latest` tags.
- **CI-friendly exit codes**: `--strict` exits non-zero when any `HIGH` or `CRITICAL` finding is detected.
- **Cross-platform path handling**: resolves `src/rules` via `fileURLToPath` on Linux, macOS, and Windows.
- **Automated daily audit** (`.github/workflows/daily-audit.yml`, `06:00 UTC`): builds the CLI, validates YAML rule syntax and regex compilation, asserts `safe-skill.md` passes and `malicious-skill.md` fails under `--strict`, and commits `LEADERBOARD.md` only when real diffs exist.

## Setup & Configuration Guide

### Prerequisites
- Node.js `>= 22`
- npm `>= 10`

### Local Development
```bash
npm install
npm run build        # compiles TypeScript into dist/
```

### CLI Usage & Flags
```text
agent-gate [scan] [target] [--strict] [--json]
```

| Argument / Flag | Default | Description |
| :--- | :--- | :--- |
| `scan` | optional | Explicit subcommand alias (scanning runs with or without it). |
| `target` | `.` | Path to a file or directory to scan (skips `node_modules`, `.git`, `dist`). |
| `--strict` | off | Exit with code `1` if any `CRITICAL` or `HIGH` finding is reported. |
| `--json` | off | Emit structured JSON (`{ target, findingCount, blocking, findings }`). |

### Rule Format Example
Add a `.yaml` or `.yml` file inside `src/rules/`. Use **single-quoted** YAML strings for regex patterns so backslashes (`\.`, `\s`, `\|`, `\$`) are preserved verbatim under YAML 1.2:

```yaml
rules:
  - id: AG-SEC-001
    severity: CRITICAL
    description: Direct reference to sensitive credential or key files.
    pattern: '(\.env|id_rsa|\.aws/credentials|\.ssh/|OPENAI_API_KEY|ANTHROPIC_API_KEY)'
    remediation: Never read local secret files or dump API keys from agent skills or hooks.
```

Valid severities: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.

### Running Tests & Verification
```bash
npm run build
npm test
npm pack --dry-run
```

## Roadmap

- Expand YAML rule coverage with paired pass/fail fixture tests.
- Add automated Node test runner assertions in `package.json` covering all rule files.
- Populate [`LEADERBOARD.md`](./LEADERBOARD.md) with audited open-source MCP server configs.
- Add SARIF output mode for direct integration with GitHub Code Scanning.

## Contributing

Contributions are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on submitting new rules and test fixtures.

## License

Released under the [MIT License](./LICENSE).
