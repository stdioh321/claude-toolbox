# Phase 6: CLAUDE.md

## Root CLAUDE.md (short: under ~150 lines)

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

## Per-repo CLAUDE.md

Stack, commands (build, test, lint, run locally), where migrations live and
which tool is used, observed code conventions, and repo-specific pitfalls.
If a CLAUDE.md already exists, **add to it without deleting** the team's content.

In `update` and `refresh` modes, only touch the "Critical rules" section of the
root CLAUDE.md, and only when critical rules were added, changed, or deprecated.
