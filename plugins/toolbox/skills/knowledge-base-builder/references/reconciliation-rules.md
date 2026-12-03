# Reconciliation rules (7C)

How `update` and `refresh` match fresh findings to existing entries and decide to add, update or remove them.

**Matching entries.** Match a fresh finding to an existing entry in this order:
1. same ID (rules: BR-xxx);
2. same subject (table/integration/term name);
3. for rules: same evidence location or same data and condition, even if worded differently.

If a match is ambiguous, don't guess: record it in `_review.md` and leave the
existing entry untouched.

**Add.** New finding with no match → add it with the next sequential ID (never reuse
IDs), confidence set by [rule-confidence-levels.md](rule-confidence-levels.md), and `🆕 added <date>` in its history.

**Update.** Matched and something changed (evidence, line numbers, scope, exceptions,
gaps, confidence) → update the entry, **keep its ID**, and add a line to its history.
- Updating line numbers or file paths only (same behavior) is a silent update:
  list it in the changelog but don't flag it for review.
- A change in behavior (condition, exception, scope) is a significant update:
  flag it in `_review.md`.
- Gaps that no longer exist → move them to "Resolved gaps" with the date.

**Remove.** Existing entry with no fresh match → **never delete immediately.**

1. Verify first: search again with alternative terms, check renamed or moved files,
   and look in `git log` for the commit that removed it.
2. Then act by entry type:

| Entry | Confirmed gone | Not sure |
|---|---|---|
| Rule 🟡/🟢/🔵/🔴 | mark `~~deprecated~~` with date, reason, and the removing commit | keep it; add to `_review.md` as "not found in refresh" |
| Rule ✅ Confirmed | **never auto-deprecate**: mark 🔴 Conflict and add to `_review.md` | same |
| Table / column | move to "Removed" section with the migration that dropped it | keep it; add to `_review.md` |
| Integration | move to "Removed" section with the evidence | keep it; add to `_review.md` |
| Glossary term / decision | keep it (history still matters); mark as historical if obsolete | keep it |

Deprecated and removed entries stay in the files; history is part of the knowledge.

**Protected content (never overwrite or remove):**
- anything between `<!-- manual -->` and `<!-- /manual -->`;
- fields written by people: "Reviewed by", answers to "Questions for the team", notes;
- ✅ Confirmed status (can only become 🔴 Conflict, never be downgraded silently).
