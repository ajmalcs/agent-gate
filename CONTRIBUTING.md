# Contributing to agent-gate

1. Add new detection rules as YAML files under `src/rules/` with `id`, `severity`, `description`, `pattern`, and `remediation`.
2. Add both a safe and a triggering fixture under `tests/fixtures/`.
3. Run the scanner locally and ensure CI passes before opening a pull request.
