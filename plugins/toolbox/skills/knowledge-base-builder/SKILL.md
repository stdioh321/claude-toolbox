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
   (see [rule-confidence-levels.md](references/rule-confidence-levels.md)). The team reviews each rule before it becomes "confirmed".
6. **Never delete knowledge silently.** Removals are verified first, then
   deprecated or moved to a "Removed" section (see [reconciliation-rules.md](references/reconciliation-rules.md)).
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

## How this skill is organized

This file is the orchestrator: principles, parameters and the order of phases.
Each phase and each shared rule set lives in its own file under `references/`.
**Read a reference file right before running its phase**, not all upfront, to keep
context small. Paths are relative to this skill's directory.

### Phases

| Phase | File | Responsibility |
|---|---|---|
| 0 | [phase-0-discovery.md](references/phase-0-discovery.md) | Find repos, stacks and available sources; write `_inventory.md` |
| 1 | [phase-1-structure.md](references/phase-1-structure.md) | Create the `knowledge/` layout, file headers and `<!-- manual -->` protection |
| 2 | [phase-2-architecture-and-integrations.md](references/phase-2-architecture-and-integrations.md) | Entry points, modules, repo communication, external integrations |
| 3 | [phase-3-data-model.md](references/phase-3-data-model.md) | Tables, relationships, enums, readers/writers, DB vs migrations |
| 4 | [phase-4-business-rules.md](references/phase-4-business-rules.md) | Where to look for rules, consistency check, critical rules |
| 5 | [phase-5-jira-and-confluence.md](references/phase-5-jira-and-confluence.md) | Cross-check rules and decisions against Jira/Confluence |
| 6 | [phase-6-claude-md.md](references/phase-6-claude-md.md) | Root and per-repo `CLAUDE.md` |
| 7 | [phase-7-update-and-refresh.md](references/phase-7-update-and-refresh.md) | Run state (7.0), `update` (7A) and `refresh` (7B) flows |
| 8 | [phase-8-final-report.md](references/phase-8-final-report.md) | `_review.md` contents and the reply to the user |

### Shared rule sets

| File | Responsibility | Used by |
|---|---|---|
| [rule-confidence-levels.md](references/rule-confidence-levels.md) | Confidence levels (✅ 🟢 🟡 🔵 🔴) and their criteria | Phases 4, 5, 7 |
| [rule-entry-format.md](references/rule-entry-format.md) | Format of a `BR-xxx` entry in `business-rules.md` | Phases 4, 7 |
| [reconciliation-rules.md](references/reconciliation-rules.md) | Matching, add/update/remove and protected content (7C) | Phase 7 |
| [change-report.md](references/change-report.md) | `_changelog.md` report format (7D) | Phase 7 |
| [checklist.md](references/checklist.md) | Final checks before reporting | End of every run |

Before finishing any run, read [checklist.md](references/checklist.md) and confirm every item.
