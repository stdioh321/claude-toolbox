# pr-title-and-description

> Type: skill · Plugin: `toolbox` · Source: [`plugins/toolbox/skills/pr-title-and-description/SKILL.md`](../../plugins/toolbox/skills/pr-title-and-description/SKILL.md)

## What it does

Writes a pull request **title and description** from the real git changes of the current branch, following widely used best practices:

- **Title:** specific, imperative, at most 72 characters, in the repo's convention (Conventional Commits, ticket prefix, or plain sentence).
- **Origin links first:** the description always starts with links to where the work came from, such as the Jira task and its epic or a GitHub issue, when one exists.
- **Description:** what changed and **why**, how to test it, screenshots for UI changes, risks and rollout, notes for reviewers, and linked issues (`Closes #N` vs `Refs #N`).

It detects the repo's PR template, title convention and ticket ID automatically. Optionally, it creates or updates the PR with the GitHub CLI.

What it never does:

- invent motivation, test results or screenshots (unknowns become `TODO:` for you);
- create, edit or push anything without your explicit confirmation;
- include secrets or personal data.

Based on [Google's "Writing good CL descriptions"](https://google.github.io/eng-practices/review/developer/cl-descriptions.html), [GitHub's guide to helping others review your changes](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/getting-started/helping-others-review-your-changes), [GitHub's "How to write the perfect pull request"](https://github.blog/engineering/how-to-write-the-perfect-pull-request/), [Graphite's PR title and description guide](https://graphite.dev/guides/best-practices-pr-titles-descriptions), the [tidyverse code review guide](https://code-review.tidyverse.org/author/submitting.html) and [Conventional Commits for squash-merged PR titles](https://github.com/amannn/action-semantic-pull-request).

## Requirements

- A git repository with a branch that has commits ahead of its base branch.
- Optional, for the origin links:
  - Atlassian (Jira) connector, to resolve the task URL, title and parent epic from the ticket key;
  - or a `JIRA_BASE_URL` env var (e.g. `https://yourcompany.atlassian.net`), or a Jira base URL mentioned in the repo's `CLAUDE.md`/`CONTRIBUTING.md`.

  Without any of these, the skill keeps the ticket ID and adds a `TODO:` to add the link. It never guesses a domain.
- Optional: [GitHub CLI](https://cli.github.com/) (`gh`), logged in (`gh auth status`). It is used to read existing and recent PRs and, with `--create`/`--update`, to write the PR. Without `gh`, the skill still prints the title and description.

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin:

   ```bash
   claude plugin install toolbox@claude-toolbox
   ```

3. Restart Claude Code (or start a new session).
4. Verify: type `/pr-title` and check that `/toolbox:pr-title-and-description` is listed.

### Alternative: install as a personal skill (no plugin)

Link the skill folder from a local clone into your user skills folder. It then works in every project as `/pr-title-and-description` (no `toolbox:` prefix), and a `git pull` of the clone updates it:

```bash
git clone git@github.com:stdioh321/claude-toolbox.git ~/claude-toolbox
ln -s ~/claude-toolbox/plugins/toolbox/skills/pr-title-and-description ~/.claude/skills/pr-title-and-description
```

Remove it with `rm ~/.claude/skills/pr-title-and-description` (removes only the link).

## Usage

1. Commit your work on a feature branch.
2. Run `/toolbox:pr-title-and-description`, optionally with a base branch and flags. You can also ask "write a PR description for this branch".
3. The skill:
   1. reads the branch, commits and diff against the base;
   2. detects the PR template, title convention (from PR-title linters, commitlint, recent PR titles) and the ticket ID from the branch name or commits;
   3. resolves the task origin links (Jira task and parent epic, GitHub issue) and puts them on the first line of the description;
   4. may ask you one question if the reason for the change can't be found;
   5. prints the title and description, plus any `TODO:` items and a split suggestion if the PR is large.
4. Review and edit the draft.
5. With `--create` or `--update`, confirm the final text and the skill runs `gh pr create` / `gh pr edit`, then reports the PR URL.

### Arguments and options

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `base-branch` (1st, positional) | `string` (branch name) | no | existing PR base, else the repo default branch | Branch to compare against |
| `--create` | `boolean` flag | no | `false` | Create the PR with `gh` after you approve the draft |
| `--update` | `boolean` flag | no | `false` | Update the current branch's PR with `gh` after you approve the draft |
| `--draft` | `boolean` flag | no | `false` | With `--create`, open a draft PR |

### Default description structure

Used when the repo has no PR template; sections that don't apply are left out.

| Section | Content |
|---|---|
| Origin line (always first) | `**Task:** [ABC-123 – title](link) · **Epic:** [ABC-100 – title](link)`; omitted only when there is no task |
| Summary | 1–3 sentences: what and why, problem first |
| Changes | Behavior-level bullets, not a file list |
| How to test | Steps plus what was actually run |
| Screenshots / recordings | Before/after for UI changes |
| Risks and rollout | Breaking changes, migrations, flags, env vars, rollback |
| Review notes | Where to start, review order, files to skim, open questions |
| Related | `Closes #N`, `Refs #N`, ticket links |

## Examples

### Print a title and description

```text
/toolbox:pr-title-and-description
```

Example output for branch `feature/ABC-123-csv-export` in a repo whose PR titles use ticket prefixes:

````markdown
**Title**
```
ABC-123: Add CSV export to the reports page
```

**Description**
```markdown
**Task:** [ABC-123 – CSV export for reports](https://yourcompany.atlassian.net/browse/ABC-123) · **Epic:** [ABC-100 – Reporting v2](https://yourcompany.atlassian.net/browse/ABC-100)

## Summary
Support needs to send monthly report data to customers, which today requires
copying tables by hand. This adds a CSV export to the reports page.

## Changes
- Add `GET /reports/:id/export.csv`, streamed to keep memory flat on large reports
- Add an "Export CSV" button with loading and error states

## How to test
1. Open any report and click **Export CSV**
2. The file downloads with the same rows and columns as the table

Ran: `npm test` (new tests in `reports.export.spec.ts`).

## Screenshots / recordings
TODO: add before/after screenshots

## Related
- ABC-123
```
````

### Compare against a different base and open a draft PR

```text
/toolbox:pr-title-and-description develop --create --draft
```

The skill writes the draft and waits for your approval. It then runs `gh pr create --base develop --draft ...` and prints the PR URL.

### Rewrite the title and description of an existing PR

```text
/toolbox:pr-title-and-description --update
```

Reads the current PR (`gh pr view`), rewrites both fields from the full branch diff and updates it after confirmation.

### Natural language

```text
Describe my changes for review, the repo uses conventional commits
```

## Files

| File | Responsibility |
|---|---|
| `SKILL.md` | Orchestrator: principles, arguments, step order, file index |
| `references/step-1-gather-context.md` | Branch, existing PR, commits and diff |
| `references/step-2-repo-conventions.md` | PR template, title convention, ticket IDs |
| `references/step-2-5-origin-links.md` | Task/epic origin link resolution |
| `references/step-3-understand-the-change.md` | Type, why, what, impact, risk, size |
| `references/step-4-title-rules.md` | Title rules |
| `references/step-5-description-template.md` | Origin line, default sections, writing rules |
| `references/step-6-present-and-confirm.md` | Output format and review list |
| `references/step-7-create-or-update.md` | `gh pr create` / `gh pr edit` after confirmation |
| `references/checklist.md` | Final checks |

To change one behavior (e.g. the title rules), edit only its file.

## Troubleshooting

| Problem | Fix |
|---|---|
| "No commits ahead of base" | Commit your work, or pass the right base branch as the first argument. |
| Wrong title format | Pass the convention in your request ("use conventional commits"), or add a PR-title linter/template to the repo so it is detected. |
| `--create` / `--update` fails | Check `gh auth status` and that the branch is pushed (`git push -u origin <branch>`). |
| Description has `TODO:` items | Expected: the skill doesn't invent motivation, test results or screenshots. Fill them in before requesting review. |
| Wrong ticket detected | Mention the right ticket ID in your request. |
| Origin line says `TODO: add link to ABC-123` | Connect the Atlassian connector, set `JIRA_BASE_URL`, or paste the task link in your request. |
| Epic link missing | The epic is read from the Jira issue's parent; it needs the Atlassian connector. Paste the epic link in your request otherwise. |

## Uninstall

```bash
claude plugin uninstall toolbox@claude-toolbox
```
