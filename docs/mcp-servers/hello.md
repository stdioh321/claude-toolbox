# hello (MCP server)

> Type: MCP server · Plugin: `examples` · Source: [`plugins/examples/.mcp.json`](../../plugins/examples/.mcp.json)

## What it does

Reference example of a plugin **MCP server**. `.mcp.json` starts `mcp/hello-server.mjs`, a dependency-free Node.js stdio server that exposes one tool, `greet`. The tool returns a greeting for the name you pass, or for the `greeting_name` user config value, which the server receives through the `GREETING_NAME` env var.

It makes no network calls and touches no files. Bad input (a non-string `name`, an unknown tool) gets a JSON-RPC error back instead of crashing the server.

## Requirements

- Node.js 18 or newer on your `PATH` (`node --version`).

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin that ships it:

   ```bash
   claude plugin install examples@claude-toolbox
   ```

3. Restart Claude Code (or start a new session).
4. Verify: run `/mcp` and check that `plugin:examples:hello` is connected.

## Usage

1. The server starts automatically with the plugin.
2. Ask Claude to use it; the tool is named `mcp__plugin_examples_hello__greet`.
3. Claude calls the tool and shows the returned text.

## Examples

### Greet with the configured name

```text
Use the hello MCP server's greet tool
```

Returns `Hello, <greeting_name>! (from the examples plugin MCP server)`.

### Greet someone else

```text
Call the greet tool with name "Ada"
```

### Test the server without Claude Code

```bash
printf '%s\n' \
  '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"greet","arguments":{"name":"Ada"}}}' \
  | node plugins/examples/mcp/hello-server.mjs
```

## How to build your own

Start from the template [`templates/mcp-server/`](../../templates/mcp-server/) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Add `plugins/<plugin>/.mcp.json` with `{"mcpServers": {"<name>": {...}}}`.
2. Local servers: `command`, `args` (use `${CLAUDE_PLUGIN_ROOT}` for bundled files), optional `env`. Remote servers: `"type": "http"` and a `url`.
3. Pass user settings with `${user_config.KEY}` in `args` or `env`.
4. Write the server as a typed `.mjs` (`// @ts-check` + JSDoc): narrow every incoming param from `unknown`, and answer bad input with a JSON-RPC error instead of crashing.
5. Tools show up as `mcp__plugin_<plugin>_<server>__<tool>`.

## Troubleshooting

| Problem | Fix |
|---|---|
| `/mcp` shows the server as failed | Check `node --version` (18+); run the test command above to see errors. |
| Claude reports `Unknown tool` | Only `greet` exists; ask Claude to call `greet`. |
| Greeting uses "there" | `greeting_name` is empty; set it with `/plugin configure examples@claude-toolbox`. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
