# Rule confidence levels

Used by Phase 4 (extraction) and Phase 7 (reconciliation). A rule's level only changes with new evidence or human review.

| Level | Criteria |
|---|---|
| ✅ Confirmed | Reviewed and approved by the team (never assigned automatically) |
| 🟢 Strong | Enforced in code **and** documented (test, Jira, or Confluence) |
| 🟡 Inferred | Enforced in code, not documented |
| 🔵 Documented only | In Jira/Confluence, but not found in the code |
| 🔴 Conflict | Code and docs disagree, or different paths behave differently |
