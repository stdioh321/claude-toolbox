---
description: Example slash command that summarizes the current git branch and working tree
argument-hint: "[extra instructions]"
allowed-tools: Bash(git status:*), Bash(git branch:*), Bash(git log:*)
---

This is the reference example of a plugin **command** (`commands/<name>.md`, legacy layout; skills are the preferred format for new work).

## Arguments

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `extra-instructions` (rest of the input) | `string` | no | none | Extra instructions added to the summary request |

Current branch: !`git branch --show-current`

Working tree:
!`git status --short`

Last 3 commits:
!`git log --oneline -3`

Summarize the state of this repository in at most 5 bullet points: branch, uncommitted changes, and recent work.
Extra instructions from the user (may be empty): $ARGUMENTS
