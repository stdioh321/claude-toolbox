# examples

> Type: plugin · Marketplace: `claude-toolbox` · Source: [`plugins/examples/`](../../plugins/examples/)

## What it does

A reference plugin with **one minimal, working example of every Claude Code plugin component**. Install it to see each component in action, or copy any file as a starting point for a real one.

| Component | Example | Location in the plugin | Guide |
|---|---|---|---|
| Skill | `hello-skill` | `skills/hello-skill/SKILL.md` | [guide](../skills/hello-skill.md) |
| Command | `hello-command` | `commands/hello-command.md` | [guide](../commands/hello-command.md) |
| Agent | `code-explainer` | `agents/code-explainer.md` | [guide](../agents/code-explainer.md) |
| Hook | `log-file-edits` | `hooks/hooks.json` + `hooks/scripts/` | [guide](../hooks/log-file-edits.md) |
| MCP server | `hello` | `.mcp.json` + `mcp/hello-server.mjs` | [guide](../mcp-servers/hello.md) |
| LSP server | `bash` | `.lsp.json` | [guide](../lsp-servers/bash.md) |
| Output style | `concise-reviewer` | `output-styles/concise-reviewer.md` | [guide](../output-styles/concise-reviewer.md) |
| Theme (experimental) | `Toolbox Midnight` | `themes/toolbox-midnight.json` | [guide](../themes/toolbox-midnight.md) |
| Monitor (experimental) | `git-change-watcher` | `monitors/monitors.json` + `monitors/scripts/` | [guide](../monitors/git-change-watcher.md) |
| Executable | `examples-hello` | `bin/examples-hello` | [guide](../executables/examples-hello.md) |
| Workflow | `two-angle-review` | `workflows/two-angle-review.js` | [guide](../workflows/two-angle-review.md) |
| User config | `greeting_name` | `userConfig` in `.claude-plugin/plugin.json` | [guide](../user-config/examples-user-config.md) |

Side effects while enabled: the hook appends to a log file in the plugin's data folder, and the LSP server starts for `.sh` files if `bash-language-server` is installed. Nothing else runs unless you invoke it.

Not included, because they need external services or aren't runtime components:

- **channels**: a `channels` entry bound to a messaging MCP server (Telegram, Discord, ...);
- **dependencies**: `"dependencies": ["other-plugin"]` in `plugin.json`;
- **mods / hooks modules**: JS modules that change the Claude Code UI;
- **evals**: `evals/` suites for `claude plugin eval`.

See the [plugins reference](https://code.claude.com/docs/en/plugins/components.md) for those.

## Requirements

- Claude Code with plugin support.
- Node.js 18+ for the MCP server.
- Optional: `bash-language-server` for the LSP example.

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin:

   ```bash
   claude plugin install examples@claude-toolbox
   ```

3. When prompted, enter a **Greeting name** (or leave it empty).
4. Restart Claude Code.
5. Verify: `claude plugin details examples@claude-toolbox` lists all components, and `/mcp` shows `plugin:examples:hello` connected.

## Usage

1. Pick a component from the table above and follow its guide.
2. To build your own component, copy the matching file into your plugin and follow the guide's **How to build your own** section.

## Examples

### Tour every component in one session

```text
/examples:hello-skill                         # skill (also starts the monitor)
/examples:hello-command                       # command
@agent-examples:code-explainer explain README.md   # agent
Use the greet tool from the hello MCP server  # MCP server
/output-style                                 # pick examples:concise-reviewer
/theme                                        # pick Toolbox Midnight
! examples-hello                              # executable
/examples:two-angle-review                    # workflow (needs uncommitted changes)
```

### Copy an example into the toolbox plugin

```bash
cp -r plugins/examples/skills/hello-skill plugins/toolbox/skills/my-skill
# rename, edit SKILL.md, write docs/skills/my-skill.md, update README.md
```

## Troubleshooting

| Problem | Fix |
|---|---|
| A component is missing | Run `claude plugin validate plugins/examples` to see what the plugin provides; restart Claude Code. |
| `/plugin` shows an LSP error | Install `bash-language-server`, or ignore it: the other components still work. |
| MCP server failed | Check `node --version` is 18+. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```
