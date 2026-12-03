---
description: <What the command does, shown in /help>
argument-hint: "[<argument>]"
allowed-tools: Bash(<command>:*)
---

<One line: what this command does and when to use it. Keep commands short and single-purpose; if it needs steps or rule sets, make it a skill instead.>

## Arguments

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `<argument>` (rest of the input) | `string` | no | none | <what it changes> |

<Context gathered before the prompt runs (needs a matching allowed-tools entry):>
!`<command>`

<Instructions for Claude. Use $ARGUMENTS for the user's input.>

## Output

<Exact shape of the answer, e.g. "at most 5 bullet points: ...".>
