# Business rule entry format

Used when adding or updating any rule in `knowledge/business-rules.md`.

In `business-rules.md`, group rules by domain (Users, Orders, Payments...):

```markdown
## BR-012: Deactivated users are immutable
- **Confidence:** 🟡 Inferred
- **Critical:** yes
- **Rule:** users with `is_active = false` cannot have any data changed.
- **Exceptions:** changing `is_active` itself.
- **Scope:** API, jobs, imports, admin (any write path to `users`).
- **Evidence:**
  - `repo-api/src/user/UserService.java:142` (guard in update)
  - `repo-api/test/UserServiceTest.java:88` (test `shouldNotUpdateInactiveUser`)
- **Gaps:**
  - `repo-worker/jobs/SyncUsersJob.py:57` updates `email` without checking `is_active`
- **Resolved gaps:** —
- **Questions for the team:** should the sync job follow this rule?
- **History:** 🆕 added 2026-12-03
```

Number rules sequentially (BR-001, BR-002...) and never reuse an ID.
