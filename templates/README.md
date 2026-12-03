# Templates

Every new resource **must** start from the matching template. Copy it, rename it, and replace every `<placeholder>` and `TODO`. Then run `npm run check`.

| Resource | Template | Copy to (inside `plugins/<plugin>/`) |
|---|---|---|
| Guide (required for every resource) | [guide.md](guide.md) | `docs/<type>/<name>.md` (repo root) |
| Plugin manifest | [plugin/plugin.json](plugin/plugin.json) + [plugin/marketplace-entry.json](plugin/marketplace-entry.json) | `.claude-plugin/plugin.json` + entry in `.claude-plugin/marketplace.json` |
| Skill | [skill/](skill/) (`SKILL.md` + `references/`) | `skills/<skill-name>/` |
| Command | [command.md](command.md) | `commands/<command-name>.md` |
| Agent | [agent.md](agent.md) | `agents/<agent-name>.md` |
| Output style | [output-style.md](output-style.md) | `output-styles/<style-name>.md` |
| Hook | [hooks/](hooks/) (`hooks.json` + typed handler) | `hooks/` |
| MCP server | [mcp-server/](mcp-server/) (`.mcp.json` + typed server) | `.mcp.json` + `mcp/<server>.mjs` |
| LSP server | [lsp-server/.lsp.json](lsp-server/.lsp.json) | `.lsp.json` |
| Theme | [theme/theme.json](theme/theme.json) | `themes/<slug>.json` |
| Monitor | [monitor/](monitor/) (`monitors.json` + typed script) | `monitors/` |
| Executable | [executable/](executable/) (launcher + typed module) | `bin/<tool>` + `lib/<tool>.mjs` |
| Workflow | [workflow/workflow.js](workflow/workflow.js) | `workflows/<name>.js` |

What the templates enforce (see the rules in [`CLAUDE.md`](../CLAUDE.md)):

- **Single responsibility:** a main file that orchestrates, plus one file per step, rule set or checklist.
- **Strong typing:**
  - typed frontmatter;
  - typed argument tables (`| Argument | Type | Required | Default | Description |`);
  - type-checked code (`// @ts-check` + JSDoc under the strict `tsconfig.json`);
  - schema-typed workflow agents;
  - typed `userConfig`.
