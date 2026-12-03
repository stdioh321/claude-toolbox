# Step 5: Write the description

**Always start the description with the Origin line** ([step-2-5-origin-links.md](step-2-5-origin-links.md)), before anything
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
