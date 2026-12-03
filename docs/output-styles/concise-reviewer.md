# concise-reviewer

> Type: output style · Plugin: `examples` · Source: [`plugins/examples/output-styles/concise-reviewer.md`](../../plugins/examples/output-styles/concise-reviewer.md)

## What it does

Reference example of a plugin **output style**. When selected, Claude answers tersely: findings first, short bullets, every codebase claim cited as `path:line`, review findings ordered by severity, and 15 lines at most unless you ask for more.

`keep-coding-instructions: true` keeps Claude Code's normal software-engineering instructions; the style only changes how answers are written.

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
4. Verify: run `/output-style` and check that `examples:concise-reviewer` is listed.

## Usage

1. Run `/output-style` and pick `examples:concise-reviewer`.
2. Work as usual; replies follow the style until you switch back.
3. Return to normal with `/output-style` → `default`.

## Examples

### Select the style

```text
/output-style
```

Choose `examples:concise-reviewer`.

### Review with the style on

```text
Review the uncommitted changes
```

Returns a short, severity-ordered bullet list with `path:line` on every item.

## How to build your own

Start from the template [`templates/output-style.md`](../../templates/output-style.md) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/output-styles/<style-name>.md`.
2. Frontmatter: `name`, `description`, `keep-coding-instructions` (`true` keeps the default coding behavior).
3. The body is added to the system prompt: describe tone, structure and length rules.

## Troubleshooting

| Problem | Fix |
|---|---|
| Style not listed | Restart Claude Code after installing. |
| Answers too short | Ask for detail explicitly, or switch back to `default`. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
