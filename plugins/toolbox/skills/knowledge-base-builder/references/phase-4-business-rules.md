# Phase 4: Business rule extraction

This is the most important phase. The goal is to find **explicit and implicit**
rules and check whether they are enforced consistently.

## 4.1 Where to look

Scan each repo for these patterns:

| Source | What signals a rule |
|---|---|
| Validations | `if (...) throw`, guard clauses, validators, annotations (`@NotNull`, `@Valid`, custom constraints), schemas (Zod, Joi, Pydantic, JSON Schema) |
| Domain exceptions | classes like `*NotAllowedException`, `*InvalidStateException`, business error messages |
| State machines | status checks before actions, allowed transitions, status enums |
| Permissions | role/profile checks, policies, authorization middleware |
| Database | `CHECK`, `UNIQUE`, `NOT NULL` with business meaning, foreign keys with `ON DELETE`, triggers |
| Calculations | pricing, discount, interest, deadline, rounding, and limit formulas |
| Dates and deadlines | time windows, expiration, business days, time zones |
| Tests | test names (`should not allow...`, `must block...`) often describe the rule better than the code |
| Feature flags and configs | configurable limits and behaviors |
| Comments | `// rule:`, `// do not remove`, `// client requirement`, TODOs about rules |
| Jira/Confluence | acceptance criteria, specification pages, recorded decisions |

## 4.2 Check consistency (required step)

For each rule found:

1. Identify **every path** that affects the data involved:
   endpoints, jobs, consumers, imports, scripts, admin panels, across **all repos**.
2. Check whether each path follows the rule.
3. If any path doesn't, record it as a **gap**, with `file:line`.

Example: if `UserService.update()` blocks changes to users with
`is_active = false`, find every other place that UPDATEs `users`
(other services, jobs, raw SQL, other repos) and check whether they block it too.

## 4.3 Rate the confidence

Rate every rule with the levels in [rule-confidence-levels.md](rule-confidence-levels.md).

## 4.4 Write the entry

Write every rule in the format of [rule-entry-format.md](rule-entry-format.md).

## 4.5 Critical rules

Mark a rule as **critical** if breaking it causes data loss or corruption,
financial impact, legal/compliance problems (GDPR, LGPD, etc.), or a security
failure. Critical rules go into the root `CLAUDE.md` in Phase 6.
