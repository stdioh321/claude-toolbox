---
name: knowledge-base-builder
description: Creates and maintains a knowledge base for multi-repository projects — architecture, data model, integrations, glossary, and business rules — by analyzing code, migrations, tests, Jira, Confluence, and the database. Identifies implicit business rules in the code, rates the confidence of each one, and flags inconsistencies. Supports full creation, incremental updates, and full refresh (re-fetch everything and add/update/remove entries). Use when the user asks to "create the knowledge base", "map the project", "document business rules", "extract rules from the code", "update" or "refresh the knowledge base", or invokes /knowledge-base-builder.
argument-hint: "[create|update|refresh] [--scope=...] [--domain=...] [--sources=...] [--dry-run]"
---

# Knowledge Base Builder

Builds the project's "memory": a versioned `knowledge/` folder and a root `CLAUDE.md`,
so any future session understands the system before changing it.

## Principles (non-negotiable)

1. **Never invent.** Every claim needs evidence: `file:line`, migration, test,
   Jira issue, or Confluence page. Without evidence, it stays out, or goes in
   as an open question.
2. **Source code is read-only.** This skill does not change code in the repos.
   It only creates and edits files in `knowledge/` and the root/repo `CLAUDE.md` files.
3. **Database is read-only.** Use only SELECT and metadata queries. Never run
   write commands. Never copy personal data into the knowledge base. Record
   structure and meaning, never real records.
4. **No secrets.** Never write credentials, tokens, URLs with passwords, or keys to any file.
5. **Explicit confidence.** Every business rule gets a confidence level
   (see Phase 4). The team reviews each rule before it becomes "confirmed".
6. **Never delete knowledge silently.** Removals are verified first, then
   deprecated or moved to a "Removed" section (see Phase 7C).
7. **Context is limited.** Process one repo/area at a time and use subagents for
   large scans, writing results to a file before moving on.

## Parameters

Arguments received: `$ARGUMENTS`

### Mode (first argument)

| Mode | What it does |
|---|---|
| `create` | Builds the knowledge base from scratch (all phases). Default when `knowledge/` doesn't exist. |
| `update` | Incremental: re-analyzes only what changed in the repos since the last run (Phase 7A). Default when `knowledge/` exists. |
| `refresh` | Full re-sync: fetches everything again from all sources, compares with the current base, and adds, updates, or removes entries (Phase 7B). Use periodically or when the base seems out of date. |

### Options

| Option | Values | Default |
|---|---|---|
| `--scope` | `all`, `architecture`, `data-model`, `integrations`, `rules`, `glossary`, `decisions` (comma-separated) | `all` |
| `--domain` | business domain name (e.g. `users`, `orders`); limits rule analysis to that domain | all domains |
| `--sources` | `code`, `db`, `jira`, `confluence` (comma-separated) | all available |
| `--dry-run` | no value; produces the change report without writing to `knowledge/` | off |

Examples:
- `/knowledge-base-builder create`
- `/knowledge-base-builder update --scope=data-model`
- `/knowledge-base-builder refresh`
- `/knowledge-base-builder refresh --scope=rules --domain=users`
- `/knowledge-base-builder refresh --sources=jira,confluence --dry-run`

If no arguments are given, choose `create` or `update` based on whether
`knowledge/` exists, and say which mode was chosen at the start.
If an argument is invalid, list the valid values and stop.

### Which phases run in each mode

| Mode | Phases |
|---|---|
| `create` | 0 → 1 → 2 → 3 → 4 → 5 → 6 → 8 (and record run state, 7.0) |
| `update` | 0 (quick check) → 7A → 6 (only if critical rules changed) → 8 |
| `refresh` | 0 → 7B (re-runs 2–5 for the scope) → 6 (only if critical rules changed) → 8 |

---

## Phase 0: Discovery

1. List the repositories in the root folder (directories containing `.git`).
2. For each repo, identify:
   - language, framework, and version (package.json, pom.xml, build.gradle,
     requirements.txt, pyproject.toml, go.mod, *.csproj, etc.);
   - type (API, frontend, worker, library, infra);
   - migration tool and where migrations live;
   - test folder and test framework.
3. Check which external sources are available:
   - Is the Atlassian connector (Jira/Confluence) available? Which project/space?
   - Is a database MCP available? Test a metadata query (list tables).
4. If something essential is missing (Jira project key, Confluence space,
   which repo owns the database), ask the user in a single message.
   If there's no answer, continue with what exists and record the gap.
5. Write the results to `knowledge/_inventory.md`.
   In `update` mode, only check that repos and sources are still the same
   and record any differences.

## Phase 1: Structure

Create these if they don't exist:

```
knowledge/
├── _inventory.md          ← Phase 0 results + last run state
├── _review.md             ← items for the team to review
├── _changelog.md          ← history of changes made by this skill
├── architecture.md
├── data-model.md
├── integrations.md
├── business-rules.md
├── glossary.md
└── decisions.md
```

Every content file starts with:

```markdown
# <Title>
> Generated by knowledge-base-builder on <date>. Last updated: <date> (<mode>). Reviewed by: <pending>.
> Source of truth: the code. If anything here disagrees with the code, check the code.
```

People can protect their own text from being changed by this skill by wrapping it in:

```markdown
<!-- manual -->
Text written by the team.
<!-- /manual -->
```

## Phase 2: Architecture and integrations

For each repo (one at a time; use a subagent if the repo is large):

1. Entry points: routes/controllers, queue consumers, scheduled jobs,
   CLIs, event handlers.
2. Main layers and modules, and what each one does.
3. How the repos communicate: HTTP calls, queues/topics, shared database,
   shared libraries. Look for service URLs, queue names, and HTTP clients.
4. External integrations (payments, email, ERPs, third-party APIs).

Write to `architecture.md` (a section per repo + a Mermaid diagram of
communication between repos) and to `integrations.md` (a section per
integration: direction, protocol, code location, error handling).

## Phase 3: Data model

1. Read the migrations in order (or the consolidated schema, if one exists)
   to get the current structure.
2. If the database MCP is available, confirm the real structure
   (tables, columns, constraints, indexes, triggers) and record any
   differences between migrations and the database in `_review.md`.
3. For each relevant table, record in `data-model.md`:
   - its business purpose (inferred from the name, code usage, and docs);
   - its main relationships;
   - the meaning of each status/enum/flag (look for constants and enums in the code);
   - which repos read from it and which write to it;
   - legacy, deprecated, or tricky fields.
4. **Don't copy migrations.** Record the meaning, not the DDL.

## Phase 4: Business rule extraction

This is the most important phase. The goal is to find **explicit and implicit**
rules and check whether they are enforced consistently.

### 4.1 Where to look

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

### 4.2 Check consistency (required step)

For each rule found:

1. Identify **every path** that affects the data involved:
   endpoints, jobs, consumers, imports, scripts, admin panels, across **all repos**.
2. Check whether each path follows the rule.
3. If any path doesn't, record it as a **gap**, with `file:line`.

Example: if `UserService.update()` blocks changes to users with
`is_active = false`, find every other place that UPDATEs `users`
(other services, jobs, raw SQL, other repos) and check whether they block it too.

### 4.3 Rate the confidence

| Level | Criteria |
|---|---|
| ✅ Confirmed | Reviewed and approved by the team (never assigned automatically) |
| 🟢 Strong | Enforced in code **and** documented (test, Jira, or Confluence) |
| 🟡 Inferred | Enforced in code, not documented |
| 🔵 Documented only | In Jira/Confluence, but not found in the code |
| 🔴 Conflict | Code and docs disagree, or different paths behave differently |

### 4.4 Entry format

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

### 4.5 Critical rules

Mark a rule as **critical** if breaking it causes data loss or corruption,
financial impact, legal/compliance problems (GDPR, LGPD, etc.), or a security
failure. Critical rules go into the root `CLAUDE.md` in Phase 6.

## Phase 5: Cross-reference with Jira and Confluence

If the Atlassian connector is available and included in `--sources`:

1. Search Confluence for specification, business rule, architecture, and
   technical decision pages in the project's space.
2. For each rule found in the docs, look for it in the code and update its
   confidence (🟢, 🔵, or 🔴).
3. Search Jira for issues with rule-related terms ("rule", "validation", "must not",
   "block", "allow") and for recurring bugs in the same module, which point to
   poorly enforced rules.
4. Record relevant technical decisions in `decisions.md`, linking the source.
5. Recurring business terms go into `glossary.md`.

Don't copy whole pages. Summarize and link the source.

## Phase 6: CLAUDE.md

### Root CLAUDE.md (short: under ~150 lines)

```markdown
# <Project name>

## Repositories
- `repo-api/`: <one line>
- `repo-front/`: <one line>
- `repo-worker/`: <one line>

## How the repos relate
<3–5 lines; details in knowledge/architecture.md>

## Knowledge base
Before changing behavior, check the relevant file in `knowledge/`:
- architecture → `knowledge/architecture.md`
- database → `knowledge/data-model.md`
- business rules → `knowledge/business-rules.md`
- integrations → `knowledge/integrations.md`
- terms → `knowledge/glossary.md`

## Critical rules (always check)
- BR-012: deactivated users cannot be changed, except for `is_active`.
- <...>

## When finishing a task
If the change affected business rules, the data model, or integrations,
update the matching file in `knowledge/` in the same PR,
or run `/knowledge-base-builder update`.
```

### Per-repo CLAUDE.md

Stack, commands (build, test, lint, run locally), where migrations live and
which tool is used, observed code conventions, and repo-specific pitfalls.
If a CLAUDE.md already exists, **add to it without deleting** the team's content.

In `update` and `refresh` modes, only touch the "Critical rules" section of the
root CLAUDE.md, and only when critical rules were added, changed, or deprecated.

## Phase 7: Update and refresh

### 7.0 Run state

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

### 7A: `update` (incremental)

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
5. Apply the changes with the reconciliation rules in 7C, then report (7D).

### 7B: `refresh` (full re-sync)

1. **Snapshot:** read the current base and build an index of existing entries:
   rules by ID, tables by name, integrations by name, glossary terms, decisions.
2. **Fresh analysis:** re-run Phases 2–5 for the requested `--scope`, `--domain`,
   and `--sources`, writing findings to a temporary working list. Do not overwrite
   the base yet.
3. **Compare and reconcile** each fresh finding against the snapshot (7C).
4. **Write** the changes (skip this step with `--dry-run`).
5. **Report** in `_changelog.md` and `_review.md` (7D).

Only entries inside the requested scope/domain/sources are candidates for
update or removal. Entries outside the scope are left untouched.

### 7C: Reconciliation rules

**Matching entries.** Match a fresh finding to an existing entry in this order:
1. same ID (rules: BR-xxx);
2. same subject (table/integration/term name);
3. for rules: same evidence location or same data and condition, even if worded differently.

If a match is ambiguous, don't guess: record it in `_review.md` and leave the
existing entry untouched.

**Add.** New finding with no match → add it with the next sequential ID (never reuse
IDs), confidence set by the Phase 4.3 criteria, and `🆕 added <date>` in its history.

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

### 7D: Change report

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
update the header dates of the changed files, and update the run state (7.0).

## Phase 8: Final report

Update `knowledge/_review.md` with:

1. **🔴 Conflicts**, always at the top.
2. **Gaps** found (paths that break rules), sorted by criticality.
3. **Significant updates** and entries "not found in refresh" (update/refresh modes).
4. **🟡 Inferred** rules awaiting confirmation.
5. **🔵 Documented only** rules, possibly not implemented.
6. **Differences** between migrations and the real database.
7. **Open questions** for the team.

In the reply to the user, report in a few lines:
- mode, scope, and how many repos were analyzed;
- in `create`: how many rules were found at each confidence level;
- in `update`/`refresh`: how many entries were added, updated, and deprecated/removed;
- the 3–5 most important findings (especially gaps in critical rules);
- the recommended next step (usually: review `_review.md`).

## Checklist before finishing

- [ ] Every rule has at least one piece of evidence with `file:line` or a link
- [ ] No rule is marked ✅ without human review
- [ ] No ✅ Confirmed rule was downgraded or deprecated automatically
- [ ] No entry was deleted without verification; removals were deprecated or moved to "Removed"
- [ ] Entries outside the requested scope were not touched
- [ ] Content inside `<!-- manual -->` blocks is unchanged
- [ ] No secrets, credentials, or real personal data in any file
- [ ] No source code file was changed
- [ ] The root CLAUDE.md is short and points to `knowledge/`
- [ ] `_review.md`, `_changelog.md`, and the "Last run" state in `_inventory.md` are updated
      (except with `--dry-run`)