# Phase 7: Update and refresh

## 7.0 Run state

At the end of every run (any mode except `--dry-run`), record in `knowledge/_inventory.md`:

```markdown
## Last run
- Mode: refresh | Scope: all | Date: 2026-12-03
- repo-api: <commit SHA>
- repo-front: <commit SHA>
- repo-worker: <commit SHA>
- Latest migration analyzed: V87__add_user_flags.sql
- Jira/Confluence checked up to: 2026-12-03
```

Using commit SHAs (rather than only dates) makes incremental updates exact.

## 7A: `update` (incremental)

1. Read the last run state from `_inventory.md`.
   If there is none, switch to `refresh` and say so.
2. For each repo, list changed files: `git diff --name-only <last-SHA>..HEAD`.
   If the SHA no longer exists (rebase, force push), fall back to `refresh` for that repo
   and say so.
3. Map the changes to areas and re-run only the affected phases:
   - new or changed migrations → Phase 3
   - routes, consumers, jobs, HTTP clients → Phase 2
   - validations, services, domain exceptions, tests, permissions → Phase 4
     (only for the affected domains, including the consistency check across all repos)
4. For Jira/Confluence: fetch only items created or updated since the last check.
5. Apply the changes with the reconciliation rules in [reconciliation-rules.md](reconciliation-rules.md), then report with [change-report.md](change-report.md).

## 7B: `refresh` (full re-sync)

1. **Snapshot:** read the current base and build an index of existing entries:
   rules by ID, tables by name, integrations by name, glossary terms, decisions.
2. **Fresh analysis:** re-run Phases 2–5 for the requested `--scope`, `--domain`,
   and `--sources`, writing findings to a temporary working list. Do not overwrite
   the base yet.
3. **Compare and reconcile** each fresh finding against the snapshot using [reconciliation-rules.md](reconciliation-rules.md).
4. **Write** the changes (skip this step with `--dry-run`).
5. **Report** in `_changelog.md` and `_review.md` using [change-report.md](change-report.md).

Only entries inside the requested scope/domain/sources are candidates for
update or removal. Entries outside the scope are left untouched.
