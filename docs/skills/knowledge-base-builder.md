# knowledge-base-builder

> Type: skill · Plugin: `toolbox` · Source: [`plugins/toolbox/skills/knowledge-base-builder/SKILL.md`](../../plugins/toolbox/skills/knowledge-base-builder/SKILL.md)

## What it does

Builds and maintains the "memory" of a multi-repository project: a versioned `knowledge/` folder plus a short root `CLAUDE.md`, so any future Claude Code session understands the system before changing it.

It analyzes code, migrations, tests, Jira, Confluence and (optionally) the database to document architecture, data model, integrations, glossary, technical decisions and — most importantly — **business rules**, both explicit and implicit. Each rule gets a confidence level and a consistency check across every write path in every repo, so gaps (paths that break a rule) are flagged with `file:line`.

What it never does:

- change source code (it only writes `knowledge/` and `CLAUDE.md` files);
- write to the database (SELECT and metadata queries only);
- copy secrets or real personal data;
- mark a rule as ✅ Confirmed (only humans do that) or delete knowledge silently.

## Requirements

- Claude Code with the `toolbox` plugin installed.
- Run it from a **root folder that contains the repositories** (each with its own `.git`).
- Optional, for richer results:
  - Atlassian (Jira/Confluence) MCP connector — for `--sources=jira,confluence`;
  - a database MCP server with read access — for `--sources=db`.

Sources that are not available are skipped and recorded as gaps.

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin:

   ```bash
   claude plugin install toolbox@claude-toolbox
   ```

3. Restart Claude Code (or start a new session).
4. Verify: type `/knowledge` in the prompt and check that `/toolbox:knowledge-base-builder` shows up.

## Usage

1. `cd` into the folder that holds all project repos and start Claude Code there.
2. Run the skill with a mode (or let it pick one):
   - no `knowledge/` folder yet → `create` (full build);
   - `knowledge/` exists → `update` (incremental, based on commits since the last run);
   - periodic full re-sync → `refresh`.
3. The skill discovers repos and sources, and may ask once for missing info (Jira project key, Confluence space, which repo owns the database).
4. It writes the results:

   ```text
   knowledge/
   ├── _inventory.md      # repos, stacks, sources, last run state (commit SHAs)
   ├── _review.md         # conflicts, gaps and questions for the team
   ├── _changelog.md      # what each run added/updated/deprecated
   ├── architecture.md
   ├── data-model.md
   ├── integrations.md
   ├── business-rules.md  # BR-001, BR-002... with confidence and evidence
   ├── glossary.md
   └── decisions.md
   CLAUDE.md              # short root file pointing to knowledge/ + critical rules
   ```

5. Review `knowledge/_review.md` with the team, and promote reviewed rules to ✅ Confirmed by hand.
6. Protect any hand-written text from future runs by wrapping it in `<!-- manual -->` … `<!-- /manual -->`.

### Arguments and options

| Argument | Type | Required | Default | Description |
|---|---|---|---|---|
| `mode` (1st, positional) | `enum`: `create` \| `update` \| `refresh` | no | `create` if `knowledge/` is missing, else `update` | Full build, incremental update, or full re-sync with add/update/remove |
| `--scope` | `enum[]` (comma-separated): `all` \| `architecture` \| `data-model` \| `integrations` \| `rules` \| `glossary` \| `decisions` | no | `all` | Which areas to (re)analyze |
| `--domain` | `string` (domain name, e.g. `users`) | no | all domains | Limits business-rule analysis to one domain |
| `--sources` | `enum[]` (comma-separated): `code` \| `db` \| `jira` \| `confluence` | no | all available | Which sources to read |
| `--dry-run` | `boolean` flag | no | `false` | Shows the change report without writing anything |

### Rule confidence levels

| Level | Meaning |
|---|---|
| ✅ Confirmed | Reviewed and approved by the team (never set automatically) |
| 🟢 Strong | Enforced in code and documented (test, Jira or Confluence) |
| 🟡 Inferred | Enforced in code, not documented |
| 🔵 Documented only | In Jira/Confluence, not found in code |
| 🔴 Conflict | Code and docs disagree, or different paths behave differently |

## Examples

### Build the knowledge base for the first time

```text
/toolbox:knowledge-base-builder create
```

Runs every phase: discovery, structure, architecture, data model, business rules, Jira/Confluence cross-check, `CLAUDE.md`, and the final review report.

### Incremental update after a sprint

```text
/toolbox:knowledge-base-builder update
```

Reads the last commit SHAs from `_inventory.md`, re-analyzes only what changed, and appends a summary to `_changelog.md`.

### Refresh only the data model

```text
/toolbox:knowledge-base-builder update --scope=data-model
```

### Preview a full refresh of one domain's rules without writing

```text
/toolbox:knowledge-base-builder refresh --scope=rules --domain=users --dry-run
```

Prints the add/update/deprecate report in the reply; `knowledge/` is untouched.

### Natural language

```text
Map this project and document the business rules
```

The skill also triggers on phrases like "create the knowledge base", "extract rules from the code" or "refresh the knowledge base".

## Troubleshooting

| Problem | Fix |
|---|---|
| `update` switched to `refresh` | No previous run state, or a recorded commit SHA no longer exists (rebase/force push). Expected; let it finish. |
| Jira/Confluence sections are empty | The Atlassian connector isn't connected, or `--sources` excluded it. Connect it and run `refresh --sources=jira,confluence`. |
| Data model not checked against the real DB | No database MCP server available. Rules are built from migrations only; differences can't be detected. |
| A rule you wrote by hand was overwritten | Wrap hand-written text in `<!-- manual -->` … `<!-- /manual -->`. |
| Context runs out on large monorepos | Narrow the run with `--scope` and `--domain`, then repeat per area. |

## Files

| File | Responsibility |
|---|---|
| `SKILL.md` | Orchestrator: principles, parameters, phase order, file index |
| `references/phase-0-discovery.md` … `phase-8-final-report.md` | One file per phase (0–8) |
| `references/rule-confidence-levels.md` | Confidence levels and their criteria |
| `references/rule-entry-format.md` | `BR-xxx` entry format |
| `references/reconciliation-rules.md` | `update`/`refresh` add/update/remove rules |
| `references/change-report.md` | `_changelog.md` report format |
| `references/checklist.md` | Final checks before reporting |

Claude reads each phase file only when it reaches that phase, which keeps context small on large projects.

## Uninstall

```bash
claude plugin uninstall toolbox@claude-toolbox
```

The generated `knowledge/` folder and `CLAUDE.md` stay in your project.
