# hello-command

> Type: command · Plugin: `examples` · Source: [`plugins/examples/commands/hello-command.md`](../../plugins/examples/commands/hello-command.md)

## What it does

Reference example of a plugin **slash command** (the legacy `commands/<name>.md` layout). It runs `git branch`, `git status` and `git log` through inline shell (`!` + backticks) before Claude sees the prompt, then asks Claude to summarize the repository state in five bullets at most.

It only reads git state; it never changes files. For new work, prefer skills: commands and skills load the same way, and only the file layout differs.

## Requirements

- Run it inside a git repository.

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
4. Verify: type `/hello-command` and check that `/examples:hello-command` is listed.

## Usage

1. Open Claude Code inside a git repository.
2. Run `/examples:hello-command [extra instructions]`.
3. Claude Code runs the three git commands listed in `allowed-tools` and inserts their output into the prompt.
4. Claude replies with a summary of the branch, uncommitted changes and recent commits.

### Arguments and options

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `extra-instructions` (rest of the input) | `string` | no | none | Added to the prompt as extra instructions for the summary. |

## Examples

### Summarize the repo

```text
/examples:hello-command
```

Returns up to 5 bullets: current branch, uncommitted files, last 3 commits.

### Summarize with a focus

```text
/examples:hello-command focus on what is not committed yet and suggest commit messages
```

## How to build your own

Start from the template [`templates/command.md`](../../templates/command.md) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/commands/<command-name>.md` (subfolders add segments: `commands/db/migrate.md` → `/<plugin>:db:migrate`).
2. Optional frontmatter: `description`, `argument-hint`, `allowed-tools`, `model`.
3. Write the prompt. Use `$ARGUMENTS` (or `$1`, `$2`) for input and ``!`command` `` for inline shell output, which needs a matching `allowed-tools` entry.

## Troubleshooting

| Problem | Fix |
|---|---|
| Inline shell output missing | The command must match an `allowed-tools` pattern, e.g. `Bash(git status:*)`. |
| "not a git repository" in output | Run Claude Code from inside a git repo. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
