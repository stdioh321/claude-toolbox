# Step 4: Write the title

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
