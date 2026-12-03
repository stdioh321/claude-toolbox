# greeting_name (user config)

> Type: user config · Plugin: `examples` · Source: [`plugins/examples/.claude-plugin/plugin.json`](../../plugins/examples/.claude-plugin/plugin.json)

## What it does

Reference example of plugin **user config** (`userConfig` in `plugin.json`). It declares one setting, `greeting_name`, that you're prompted for when you enable the plugin. Two components read it:

- the skill, through `${user_config.greeting_name}` in `SKILL.md`;
- the MCP server, through `"env": { "GREETING_NAME": "${user_config.greeting_name}" }` in `.mcp.json`.

It is not marked `sensitive`, so it's stored as plain settings. Settings marked `"sensitive": true` go to secure storage instead.

## Requirements

- None.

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
4. Verify: run `/plugin configure examples@claude-toolbox` and check that **Greeting name** is shown.

## Usage

1. When you enable the plugin, Claude Code asks for **Greeting name**.
2. Change it later with `/plugin configure examples@claude-toolbox`, or from the shell:

   ```bash
   claude plugin configure examples@claude-toolbox
   ```

3. Restart the session so the MCP server picks up the new value.

## Examples

### Set it

```text
/plugin configure examples@claude-toolbox
```

Enter `Ada` as Greeting name.

### See it used

```text
/examples:hello-skill
```

Replies with "Hello, Ada! ...". The `greet` MCP tool with no `name` argument returns the same greeting.

## How to build your own

Start from the template [`templates/plugin/plugin.json`](../../templates/plugin/plugin.json) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Add `userConfig` to `plugin.json`: `{ "<key>": { "type": "string", "title", "description", "sensitive": false } }`.
2. Read it as `${user_config.<key>}` in MCP/LSP config and in skill/agent content.
3. Hooks get it as the env var `CLAUDE_PLUGIN_OPTION_<KEY>`.
4. Set `"sensitive": true` for tokens and passwords.

## Troubleshooting

| Problem | Fix |
|---|---|
| Not prompted on install | Run `/plugin configure examples@claude-toolbox` manually. |
| MCP server still uses the old value | Restart Claude Code; MCP servers read env at start. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
