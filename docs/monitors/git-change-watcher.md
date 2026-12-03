# git-change-watcher

> Type: monitor (experimental) · Plugin: `examples` · Source: [`plugins/examples/monitors/monitors.json`](../../plugins/examples/monitors/monitors.json)

## What it does

Reference example of a plugin **monitor** (an experimental feature). A monitor is a background command whose output lines reach Claude as notifications. This one starts when the `hello-skill` skill is invoked. Every 30 seconds it checks `git status`, and it prints a line only when the number of uncommitted files changes.

It is read-only and stops by itself after 60 checks (about 30 minutes).

## Requirements

- `git` and Node.js 18+. Monitors don't start in non-interactive mode (`claude -p`).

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
4. Verify: run `/examples:hello-skill`, then check the background tasks list: `git-change-watcher` should be running.

## Usage

1. Run `/examples:hello-skill` to start the monitor (`"when": "on-skill-invoke:hello-skill"`).
2. Keep working. When you add, remove or commit files, Claude receives `git-change-watcher: N uncommitted file(s)`.
3. The monitor exits after about 30 minutes, or when the session ends.

## Examples

### Start it and see a notification

```text
/examples:hello-skill
```

Then, in a terminal, run `touch new-file.txt` in the repo. Within 30 seconds Claude is told `git-change-watcher: 1 uncommitted file(s)`.

### Run the script by hand

```bash
cd /path/to/any/git/repo
node plugins/examples/monitors/scripts/git-change-watcher.mjs   # Ctrl+C to stop
```

## How to build your own

Start from the template [`templates/monitor/`](../../templates/monitor/) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/monitors/monitors.json`: an array of `{ "name", "description", "command", "when" }`.
2. `when` is `"always"` (default, start at session start) or `"on-skill-invoke:<skill>"`.
3. Write the script as a typed `.mjs` (`// @ts-check` + JSDoc) and run it with `node "${CLAUDE_PLUGIN_ROOT}/monitors/scripts/<name>.mjs"`.
4. Print a line only when something meaningful happens: each line becomes a notification to Claude. Always add a stop condition.

## Troubleshooting

| Problem | Fix |
|---|---|
| Monitor never starts | It starts only after `hello-skill` runs, and never under `claude -p`. Monitors are experimental: update Claude Code. |
| "not a git repository" | Start Claude Code inside a git repo. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
