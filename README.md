# agent-gate

[![CI](https://github.com/ajmalcs/agent-gate/actions/workflows/ci.yml/badge.svg)](https://github.com/ajmalcs/agent-gate/actions/workflows/ci.yml)
[![Daily Audit](https://github.com/ajmalcs/agent-gate/actions/workflows/daily-audit.yml/badge.svg)](https://github.com/ajmalcs/agent-gate/actions/workflows/daily-audit.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Offline pre-install security firewall and daily-updated trust index for Claude Code, Codex, Cursor, and MCP installs.

## Quickstart

```bash
# Scan a local skill directory or MCP config offline
npx tsx bin/agent-gate.ts ./tests/fixtures

# Exit with code 1 when HIGH/CRITICAL findings are detected (CI mode)
npx tsx bin/agent-gate.ts --strict ./path/to/skill
```

## Rule Categories

YAML rules live in `src/rules/` and run completely offline:

- `injection.yaml` — Prompt injection and instruction override patterns
- `secret-read.yaml` — Unauthorized reads of `.env`, SSH keys, or credential stores
- `shell-hook.yaml` — Risky shell hooks, `curl | sh`, and arbitrary command execution
- `unpinned-mcp.yaml` — Unpinned `npx` / `uvx` MCP server versions

## Trust Index

See [LEADERBOARD.md](LEADERBOARD.md) for the daily-updated audit summary (updated at 06:00 UTC via GitHub Actions).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to add new YAML detection rules or test fixtures.

## License

MIT © [ajmalcs](https://github.com/ajmalcs)
