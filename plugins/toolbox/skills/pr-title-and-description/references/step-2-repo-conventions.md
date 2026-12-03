# Step 2: Detect repo conventions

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
   and resolve them to links for the **Origin** line ([step-2-5-origin-links.md](step-2-5-origin-links.md)).
4. **CONTRIBUTING.md / CLAUDE.md**: follow any PR rules they state.
