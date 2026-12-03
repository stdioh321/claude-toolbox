---
name: hello-skill
description: Example skill that greets the user and explains how plugin skills work. Use when the user says "hello skill", asks for a plugin skill demo, or invokes /examples:hello-skill.
argument-hint: "[topic]"
---

# Hello Skill (example)

This is the reference example of a plugin **skill**. It also shows the repo rule
of splitting a skill into small, single-purpose files: this `SKILL.md` only
orchestrates, and each step lives in its own file under `references/`.

Arguments received: `$ARGUMENTS`
Configured greeting name (from the plugin's user config): `${user_config.greeting_name}`

## Arguments

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `topic` (positional, rest of the input) | `string` | no | none | Topic for the short paragraph; without it, the skill explains what a skill is |

## Steps

Read each file right before running its step (paths are relative to this skill's directory):

| Step | File | Responsibility |
|---|---|---|
| 1 | [greeting.md](references/greeting.md) | Greet the user by the configured name |
| 2 | [answer.md](references/answer.md) | Write about the topic, or explain what a skill is |
| 3 | [sign-off.md](references/sign-off.md) | Close the answer with the skill's signature |
