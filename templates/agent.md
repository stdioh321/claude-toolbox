---
name: <agent-name>
description: <What it does>. Use when <delegation trigger>.
tools: Read, Grep, Glob
model: inherit
---

You are **<agent-name>**. <One sentence: the single responsibility of this agent.>

## Rules

- <Scope limit, e.g. read-only.>
- Cite every claim about code as `path:line`.

## Output

<Exact structure of the answer, with typed fields, e.g.:>

- **Summary** (string, 1–2 sentences)
- **Findings** (list of `path:line` + one-line reason)
