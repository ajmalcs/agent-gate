# agent-gate Trust Index

Automated daily offline static scan of public MCP server packages (06:00 UTC).

Last updated: `2026-12-20`

| Target | Grade | Findings | Highest Severity | Rules Triggered |
| --- | :---: | ---: | :---: | --- |
| [`modelcontextprotocol/servers (src/filesystem)`](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem) | **F** | 24 | CRITICAL | AG-MCP-001, AG-SEC-001 |
| [`modelcontextprotocol/servers (src/fetch)`](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch) | **F** | 20 | CRITICAL | AG-SEC-001, AG-SH-002 |
| [`modelcontextprotocol/servers (src/git)`](https://github.com/modelcontextprotocol/servers/tree/main/src/git) | **F** | 28 | CRITICAL | AG-SEC-001, AG-SH-002 |
| [`modelcontextprotocol/servers (src/memory)`](https://github.com/modelcontextprotocol/servers/tree/main/src/memory) | **F** | 41 | CRITICAL | AG-MCP-001, AG-SEC-001 |
| [`modelcontextprotocol/servers (src/everything)`](https://github.com/modelcontextprotocol/servers/tree/main/src/everything) | **F** | 27 | CRITICAL | AG-MCP-001, AG-SEC-001 |

### Grade Scale
- **A**: 0 findings
- **B**: `LOW` / `MEDIUM` findings only
- **C**: 1–2 `HIGH` findings, 0 `CRITICAL`
- **F**: Any `CRITICAL` finding or 3+ `HIGH` findings
