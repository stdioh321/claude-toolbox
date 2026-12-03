# Change report (7D)

Written at the end of every `update`/`refresh` run.

Append to `knowledge/_changelog.md` (newest at the top):

```markdown
## 2026-12-03 — refresh (scope: all)
Commits: repo-api a1b2c3d · repo-front e4f5g6h · repo-worker i7j8k9l

**Added (3):** BR-045 order cancellation window, BR-046 ..., table `user_flags`
**Updated (5):** BR-012 gap resolved in SyncUsersJob; BR-020 scope now includes admin; ...
**Deprecated/removed (1):** BR-008 (removed in commit x1y2z3, "drop legacy coupons")
**Needs review (2):** BR-031 not found in refresh; BR-017 ambiguous match
**Silent updates:** 14 evidence locations refreshed
```

With `--dry-run`, show this report in the reply instead and write nothing.
Otherwise, update `_review.md` with everything that needs a human decision,
update the header dates of the changed files, and update the run state (section 7.0 of [phase-7-update-and-refresh.md](phase-7-update-and-refresh.md)).
