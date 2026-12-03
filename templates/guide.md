# <Name>

> Type: <plugin | skill | command | agent | hook | MCP server | LSP server | output style | theme | monitor | executable | workflow | user config> · Plugin: `<plugin-name>` · Source: [`<path>`](<relative path to the source file>)

## What it does

<2–5 sentences: the problem it solves, what it produces, and what it never does (side effects, safety limits).>

## Requirements

- <Claude Code version, MCP servers, CLIs, credentials or env vars it needs. Write "None" if there are none.>

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin that ships it:

   ```bash
   claude plugin install <plugin-name>@claude-toolbox
   ```

3. Restart Claude Code (or start a new session).
4. Verify: <how to confirm it is available, e.g. type `/` and look for `/<plugin-name>:<name>`, or run `/agents`, or `/hooks`>.

## Usage

1. <Step-by-step: how to trigger it — slash command, natural-language phrase, automatic event.>
2. <What happens next, what it asks, what it writes and where.>
3. <How to review/consume the result.>

### Arguments and options

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `<arg>` | `<string \| boolean flag \| enum: a \| b \| enum[] \| integer \| path>` | `<yes \| no>` | `<default>` | <description> |

## Examples

### <Example 1 title>

```text
<exact command or prompt>
```

<What it does and the expected result.>

### <Example 2 title>

```text
<exact command or prompt>
```

<What it does and the expected result.>

## Files (multi-file resources only)

<Main file and each supporting file with its one responsibility (table). For single-file formats: "Single file".>

## How to build your own (optional)

<Steps to create a similar item: file location, required fields, key conventions.>

## Troubleshooting

| Problem | Fix |
|---|---|
| <symptom> | <fix> |

## Uninstall

```bash
claude plugin uninstall <plugin-name>@claude-toolbox
```
