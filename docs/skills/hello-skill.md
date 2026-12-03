# hello-skill

> Type: skill · Plugin: `examples` · Source: [`plugins/examples/skills/hello-skill/SKILL.md`](../../plugins/examples/skills/hello-skill/SKILL.md)

## What it does

Reference example of a plugin **skill**. It greets you by the name set in the plugin's user config and either explains what a skill is or writes a short paragraph about a topic you pass.

Skills are the preferred way to package reusable instructions. Claude loads one automatically when your request matches its `description`, and you can also run it by name. This skill only answers in chat: it does not read or write files.

## Requirements

- None. Optionally set the `greeting_name` user config (see [user-config guide](../user-config/examples-user-config.md)).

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
4. Verify: type `/hello` in the prompt and check that `/examples:hello-skill` is listed.

## Usage

1. Run it explicitly: `/examples:hello-skill [topic]`, or just say "hello skill" and let Claude load it.
2. Claude replaces `$ARGUMENTS` with what you typed after the command and `${user_config.greeting_name}` with your configured name.
3. Claude greets you, then explains skills (no argument) or writes about the topic (with an argument).
4. Running it also starts the example monitor (`git-change-watcher`), because that monitor is set to `on-skill-invoke:hello-skill`.

### Arguments and options

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `topic` (positional) | `string` | no | none | Topic for the short paragraph. Without it, the skill explains what a skill is. |

## Examples

### Explain skills

```text
/examples:hello-skill
```

Greets you and lists three bullet points about how skills work.

### Write about a topic

```text
/examples:hello-skill plugin marketplaces
```

Greets you and writes one paragraph about plugin marketplaces.

### Trigger by description

```text
hello skill, show me a plugin skill demo
```

Claude matches the description and loads the skill without the slash command.

## Files

| File | Responsibility |
|---|---|
| `SKILL.md` | Orchestrator: frontmatter, arguments, step index |
| `references/greeting.md` | Step 1: greet by the configured name |
| `references/answer.md` | Step 2: topic paragraph or skill explanation |
| `references/sign-off.md` | Step 3: closing line |

## How to build your own

Start from the template [`templates/skill/`](../../templates/skill/) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/skills/<skill-name>/SKILL.md`.
2. Add frontmatter: `name`, `description` (when Claude should use it; include trigger phrases), optional `argument-hint`.
3. Write the instructions in Markdown. Use `$ARGUMENTS` for user input and `${user_config.KEY}` for plugin config.
4. Split the skill into single-responsibility files: keep `SKILL.md` as the orchestrator (principles, arguments, a table of files and when to read them) and put each step, rule set, template or checklist in `references/<responsibility>.md`, linked by relative path.

## Troubleshooting

| Problem | Fix |
|---|---|
| Skill not listed | Restart Claude Code; check `claude plugin list` shows `examples@claude-toolbox` enabled. |
| Greeting shows an empty name | Set `greeting_name` with `/plugin configure examples@claude-toolbox`. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
