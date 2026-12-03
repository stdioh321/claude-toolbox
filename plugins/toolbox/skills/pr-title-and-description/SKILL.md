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

| Argument | Values | Default | Description |
|---|---|---|---|
| base branch (1st, optional) | branch name | the PR's base if one exists, else the repo default branch | Branch to compare against |
| `--create` | flag | off | After approval, create the PR with `gh pr create` |
| `--update` | flag | off | After approval, update the existing PR for the current branch with `gh pr edit` |
| `--draft` | flag | off | With `--create`, open it as a draft PR |

Without `--create`/`--update`, only print the title and description.
If both `--create` and `--update` are given, stop and ask which one.

## Step 1: Gather context

Run (read-only):

```bash
git branch --show-current
git remote -v
gh pr view --json number,title,body,baseRefName,url 2>/dev/null   # existing PR, if any
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null              # default branch
git log --oneline <base>..HEAD
git diff --stat <base>...HEAD
git diff <base>...HEAD
git status --short
```

- Use the three-dot diff (`<base>...HEAD`): only what this branch adds.
- If there are uncommitted changes, warn that they are not part of the PR.
- If the branch has no commits ahead of base, stop and say so.
- For very large diffs, read `--stat` first, then the most important files in full,
  and skim generated files, lockfiles and snapshots.

## Step 2: Detect repo conventions

1. **PR template**, first match wins:
   `.github/pull_request_template.md`, `.github/PULL_REQUEST_TEMPLATE.md`,
   `.github/PULL_REQUEST_TEMPLATE/*.md` (ask which one if there are several),
   `docs/pull_request_template.md`, `pull_request_template.md`.
   If found, **fill in its sections** instead of using the default body.
2. **Title convention**:
   - Conventional Commits if any of these hold: a workflow uses
     `action-semantic-pull-request` or a similar PR-title linter; `commitlint`
     config exists; most recent merged PR titles or commits on base look like
     `type(scope): subject`.
   - Ticket prefix if recent PR titles or the branch name carry an ID
     (e.g. `ABC-123: ...`, `feature/ABC-123-...`).
   - Otherwise, plain imperative sentence.
   Check recent PRs with `gh pr list --state merged --limit 10 --json title`
   when `gh` is available.
3. **Ticket / issue**: extract IDs from the branch name and commit messages
   (`ABC-123`, `#123`, `GH-123`). Use them in the title (if the convention says so)
   and resolve them to links for the **Origin** line (Step 2.5).
4. **CONTRIBUTING.md / CLAUDE.md**: follow any PR rules they state.

## Step 2.5: Resolve the task origin links

The description **must start** with links to where the work came from: the task
(Jira issue, GitHub/GitLab issue, Linear issue, etc.) and, when it exists, its
parent epic. Resolve each link from the first source that has it:

1. **The user**: a link given in the request or earlier in the conversation.
2. **Existing text**: full URLs already present in the existing PR body, commit
   messages or branch description (e.g. `https://<site>.atlassian.net/browse/ABC-123`).
3. **Jira via the Atlassian connector** (if available): fetch the issue by its key to
   get its URL (`<site>/browse/<KEY>`), its title, and its **parent epic** (`parent`
   field, or the "Epic Link" field on older projects). Add the epic link too.
4. **GitHub issues**: `#123` → `https://github.com/<owner>/<repo>/issues/123`
   (owner/repo from `git remote -v`); `gh issue view 123 --json url,title` confirms it.
5. **Configured base URL**: a Jira base URL from the `JIRA_BASE_URL` env var or the
   repo's CLAUDE.md/CONTRIBUTING.md → `<JIRA_BASE_URL>/browse/<KEY>`.
6. **Not resolvable**: keep the plain ID and add `TODO: add link to ABC-123`.
   Never guess a domain.

If no task ID or link exists at all, omit the Origin line (don't invent one).

## Step 3: Understand the change

Classify the change before writing:

- **Type**: feature, fix, refactor, performance, docs, tests, build/CI, chore, revert.
- **Why**: the problem or need. Take it from the ticket, commit bodies, code comments
  or the user. If you can't find it, ask the user one short question; if there's
  no answer, write `TODO: why is this change needed?`.
- **What**: the 2–6 most important changes, grouped by behavior, not by file.
- **Impact**: user-visible behavior, API/contract changes, DB migrations,
  config/env vars, feature flags, dependencies, performance, security.
- **Risk**: breaking changes, data migrations, rollout/rollback needs.
- **Size**: if the diff is large (roughly > 400 changed lines of non-generated code
  or several unrelated concerns), say so and suggest how it could be split.
  Don't refuse to write the description.

## Step 4: Write the title

Rules:

- Summarize **what the change does**, specific enough to understand from a PR list.
  ❌ `Fix bug`, `Update code`, `Changes`, `WIP`. ✅ `Fix session expiry on token refresh`.
- Imperative mood ("Add", "Fix", "Remove"), no trailing period.
- At most **72 characters** (longer titles get truncated in lists and in the squash
  commit). Shorten the description, never the ticket ID or convention prefix.
- Apply the detected convention:
  - Conventional Commits: `type(scope): subject`, lowercase subject,
    `!` after the type/scope for breaking changes (`feat(api)!: ...`).
  - Ticket prefix: `ABC-123: Add CSV export to reports page`.
- If the repo squash-merges, remember the title becomes the commit on the base branch.

## Step 5: Write the description

**Always start the description with the Origin line** (Step 2.5), before anything
else, including when a repo template is used. If the template already has a field for
the task link, fill that field instead of adding a second line.

```markdown
**Task:** [ABC-123 – Short task title](https://<site>.atlassian.net/browse/ABC-123) · **Epic:** [ABC-100 – Epic title](https://<site>.atlassian.net/browse/ABC-100)
```

- Include the title after the ID when it's known (from the connector or `gh`).
- Several tasks: list them separated by ` · ` (or a short list if more than three).
- GitHub issue: `**Issue:** [#123 – Title](https://github.com/<owner>/<repo>/issues/123)`.

Then use the repo template if one exists. Otherwise use this structure and **omit
sections that don't apply** (no empty headings, no "N/A" filler):

```markdown
**Task:** [ABC-123 – Short task title](<link>) · **Epic:** [ABC-100 – Epic title](<link>)

## Summary
<1–3 sentences: what this PR does and why. Lead with the problem/need.>

## Changes
- <behavior-level change 1>
- <behavior-level change 2>

## How to test
1. <step a reviewer or QA can follow>
2. <expected result>

<What you actually ran: automated tests, manual checks. Never claim tests that weren't run.>

## Screenshots / recordings
<For UI changes: before/after. If none were provided: "TODO: add before/after screenshots".>

## Risks and rollout
- <breaking changes, migrations, flags, config/env vars, rollback plan>

## Review notes
- <where to start, review order for large PRs, files that are generated or safe to skim,
  open questions for reviewers, known limitations or follow-ups>

## Related
- Closes #123 / ABC-123 <link>
```

Writing rules:

- Write for a reviewer with **no context**, and for a future reader of the history.
- Lead with the problem and the outcome, not the implementation journey.
- Prefer short bullets; explain non-obvious decisions and rejected alternatives in one line each.
- Use `Closes #N` / `Fixes #N` only when the PR fully resolves a GitHub issue
  (it auto-closes on merge); otherwise use `Refs #N`.
- Mention breaking changes explicitly, with migration steps.
- Wrap file paths, identifiers, commands and env vars in backticks.
- Match the language of the repo's existing PRs; default to English.

## Step 6: Present and confirm

Show the result as:

````markdown
**Title**
```
<title>
```

**Description**
```markdown
<body>
```
````

Then list, in one short block:
- the conventions detected (template, title format, ticket) and where each origin link came from;
- every `TODO:` the author must fill;
- a split suggestion, if the PR is large.

## Step 7: Create or update (only with --create / --update)

1. Ask for explicit confirmation of the final title and body.
2. Write the body to a temporary file (never inline it in the shell command)
   and run one of:

   ```bash
   gh pr create --base <base> --title "<title>" --body-file <tmpfile> [--draft]
   gh pr edit <number> --title "<title>" --body-file <tmpfile>
   ```

3. If the branch isn't pushed yet, tell the user and ask before pushing.
4. Report the PR URL.

## Checklist before finishing

- [ ] Description starts with the Origin line (task and epic links) when a task exists; unresolved links are `TODO:`
- [ ] Title is specific, imperative, ≤ 72 characters, follows the repo convention
- [ ] Summary states the why, not only the what
- [ ] Every claim is backed by the diff, commits, ticket or the user; unknowns are `TODO:`
- [ ] Testing section lists only what was actually run
- [ ] Breaking changes, migrations, flags and env vars are called out
- [ ] Ticket/issue linked with the right keyword (`Closes` vs `Refs`)
- [ ] Repo PR template followed, if any
- [ ] No secrets or personal data
- [ ] Nothing published without confirmation
