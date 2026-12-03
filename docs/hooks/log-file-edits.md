# log-file-edits

> Type: hook · Plugin: `examples` · Source: [`plugins/examples/hooks/hooks.json`](../../plugins/examples/hooks/hooks.json)

## What it does

Reference example of a plugin **hook**. On every `PostToolUse` event for `Write` or `Edit`, it runs `hooks/scripts/log-file-edits.mjs`, a type-checked Node script that validates the event JSON and appends `<UTC timestamp> <tool> <file path>` to a log file in the plugin's persistent data folder. The log keeps only the newest 1000 entries.

It never blocks or changes a tool call: the script always exits 0, and it only writes to its own log file.

## Requirements

- Node.js 18+ on `PATH`.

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
4. Verify: run `/hooks` and check that a `PostToolUse` hook with matcher `Write|Edit` from the `examples` plugin is listed.

## Usage

1. Nothing to invoke: the hook runs automatically while the plugin is enabled.
2. Ask Claude to create or edit any file.
3. Read the log at `~/.claude/plugins/data/<plugin-id>/edits.log` (the folder `${CLAUDE_PLUGIN_DATA}` points to).

## Examples

### See the log after an edit

```text
Create a file notes.txt with "hello"
```

Then, in a terminal:

```bash
tail ~/.claude/plugins/data/*examples*/edits.log
# 2026-12-03T12:03:32Z Write /path/to/project/notes.txt
```

### Test the script without Claude Code

```bash
echo '{"tool_name":"Edit","tool_input":{"file_path":"/tmp/a.ts"}}' \
  | CLAUDE_PLUGIN_DATA=/tmp/hook-test node plugins/examples/hooks/scripts/log-file-edits.mjs
cat /tmp/hook-test/edits.log
```

## How to build your own

Start from the template [`templates/hooks/`](../../templates/hooks/) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/hooks/hooks.json` with a top-level `"hooks"` object keyed by event (`PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `SessionStart`, `Stop`, ...).
2. Each entry has a `matcher` (tool name regex) and a list of `hooks` of `"type": "command"`.
3. Start from `templates/hooks/`: the handler is a typed `.mjs` (`// @ts-check`, JSDoc types, stdin validated at the boundary). Run it as `node \"${CLAUDE_PLUGIN_ROOT}/hooks/scripts/<handler>.mjs\"` (quoted, so paths with spaces work).
4. The event JSON arrives on stdin. Exit 0 to continue; for `PreToolUse`, exit 2 blocks the tool call and stderr is shown to Claude.

## Troubleshooting

| Problem | Fix |
|---|---|
| Log file never appears | Check `/hooks` lists the hook and `node --version` works (18+). |
| Entries say `unparsable-event` | The hook received input that isn't valid JSON; run the script by hand (example 2) to inspect it. |
| Hook shows an error | Run the script by hand with sample JSON (example 2) to see the failure. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
