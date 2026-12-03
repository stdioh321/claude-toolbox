---
name: pr-title-and-description
description: Writes a pull request title and description from the actual git changes, starting with links to the task origin (e.g. Jira task and epic), following industry best practices (Google eng-practices, GitHub docs, Conventional Commits). Detects the repo's PR template, title convention and linked ticket, explains what changed and why, how it was tested and what to watch for, and can create or update the PR with gh after confirmation. Use when the user asks to "write a PR description", "create a PR", "open a pull request", "improve this PR title", "describe my changes for review", or invokes /pr-title-and-description.
argument-hint: "[base-branch] [--create|--update] [--draft]"
---

# PR Title and Description

Writes a PR title and description that let a reviewer understand **what** changed,
**why**, and **how to verify it** without reading the whole diff first, and that
still make sense to someone reading the history years later.

## Principles (non-negotiable)

1. **Describe the real diff.** Every statement must come from the diff, commits,
   ticket or the user. Never invent motivation, test results, metrics or screenshots.
   If something is unknown, leave a clear `TODO:` for the author instead of guessing.
2. **The why matters more than the what.** The diff already shows the what;
   the description must carry the context the reviewer doesn't have.
3. **Follow the repo first.** A repo PR template, title convention or contribution
   guide always wins over the defaults below.
4. **No secrets or personal data** in the title or body (tokens, credentials,
   customer data, internal URLs with credentials).
5. **Nothing is published without confirmation.** Creating or editing a PR on the
   remote happens only with `--create`/`--update` and after the user approves the draft.

## Arguments

Arguments received: `$ARGUMENTS`

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `base-branch` (1st, positional) | `string` (branch name) | no | the existing PR's base, else the repo default branch | Branch to compare against |
| `--create` | `boolean` flag | no | `false` | After approval, create the PR with `gh pr create` |
| `--update` | `boolean` flag | no | `false` | After approval, update the existing PR for the current branch with `gh pr edit` |
| `--draft` | `boolean` flag | no | `false` | With `--create`, open it as a draft PR |

Without `--create`/`--update`, only print the title and description.
If both `--create` and `--update` are given, stop and ask which one.

## Workflow

This file is the orchestrator: principles, arguments and step order. Each step lives
in its own file under `references/`. **Read each step's file right before running
it**, in order. Paths are relative to this skill's directory.

| Step | File | Responsibility |
|---|---|---|
| 1 | [step-1-gather-context.md](references/step-1-gather-context.md) | Read branch, existing PR, commits and the diff against the base |
| 2 | [step-2-repo-conventions.md](references/step-2-repo-conventions.md) | Detect PR template, title convention, ticket IDs, repo PR rules |
| 2.5 | [step-2-5-origin-links.md](references/step-2-5-origin-links.md) | Resolve task/epic origin links (user, PR/commits, Jira, GitHub, `JIRA_BASE_URL`) |
| 3 | [step-3-understand-the-change.md](references/step-3-understand-the-change.md) | Classify type, why, what, impact, risk and size |
| 4 | [step-4-title-rules.md](references/step-4-title-rules.md) | Write the title in the repo convention, ≤ 72 chars |
| 5 | [step-5-description-template.md](references/step-5-description-template.md) | Origin line first, then template or default sections, writing rules |
| 6 | [step-6-present-and-confirm.md](references/step-6-present-and-confirm.md) | Show title/body, conventions detected, `TODO:` items |
| 7 | [step-7-create-or-update.md](references/step-7-create-or-update.md) | Only with `--create`/`--update`: confirm, then `gh pr create`/`gh pr edit` |

Before finishing, read [checklist.md](references/checklist.md) and confirm every item.
