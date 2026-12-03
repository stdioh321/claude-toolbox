---
name: <skill-name>
description: <What it does in one sentence>. Use when the user asks to "<trigger phrase 1>", "<trigger phrase 2>", or invokes /<skill-name>.
argument-hint: "<positional> [--flag]"
---

# <Skill Title>

<One paragraph: the goal, what it produces, and who it is for.>

## Principles (non-negotiable)

1. **<Principle>.** <Why it matters.>
2. **No secrets or personal data** in any output.

## Arguments

Arguments received: `$ARGUMENTS`

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `<positional>` (1st, positional) | `string` | no | <default> | <what it controls> |
| `--<flag>` | `boolean` flag | no | `false` | <what it enables> |
| `--<option>` | `enum`: `a` \| `b` | no | `a` | <what it selects> |

If an argument is invalid, list the valid values and stop.

## Workflow

This file is the orchestrator. Each step lives in its own file under `references/`;
**read each step's file right before running it**. Paths are relative to this skill's directory.

| Step | File | Responsibility |
|---|---|---|
| 1 | [step-1-responsibility.md](references/step-1-responsibility.md) | <one responsibility> |

Before finishing, read [checklist.md](references/checklist.md) and confirm every item.
