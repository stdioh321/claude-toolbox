# claude-toolbox

This repository is a Claude Code plugin marketplace. See README.md for layout and conventions.

## Global rules (apply to every change)

### Language
- Write everything in English (en-US): code, docs, skills, agents, commands, hooks, guides, commit messages.

### Every item MUST have a guide
Every plugin and every component (skill, command, agent, hook, MCP server, LSP server, output style, theme, monitor, executable, workflow, user config) added to this repo MUST ship with a step-by-step guide. No item is done without it.

- Location: `docs/<type>/<name>.md`, where `<type>` is one of: `plugins`, `skills`, `commands`, `agents`, `hooks`, `mcp-servers`, `lsp-servers`, `output-styles`, `themes`, `monitors`, `executables`, `workflows`, `user-config`.
- `plugins/examples/` holds one reference example of every component type; copy from it when adding something new.
- Start from `docs/TEMPLATE.md` and keep all of its sections:
  1. **What it does** — purpose, outputs, and what it never does (side effects, safety limits).
  2. **Requirements** — Claude Code features, MCP servers, CLIs, env vars ("None" if none).
  3. **Installation** — numbered steps: add marketplace, install plugin, restart, verify it is available.
  4. **Usage** — numbered steps to trigger it, what happens, where results go; plus an arguments/options table when it takes any.
  5. **Examples** — at least two concrete, copy-pasteable examples with the expected result.
  6. **Troubleshooting** — common problems and fixes.
  7. **Uninstall**.
- Keep the guide in sync: any change to an item's behavior, arguments or requirements updates its guide in the same change.
- Removing or renaming an item removes or renames its guide too.

### Resources MUST be split into small, single-responsibility files
Every resource (skill, command, agent, hook, output style, etc.) is built from small Markdown files, each with one responsibility, plus one main file that orchestrates them.

- **Main file** (`SKILL.md` for skills): frontmatter, purpose, non-negotiable principles, arguments, and an index table of the supporting files (file, responsibility, when to read it). It says *when* to read each file; it does not repeat their content.
- **Supporting files** live in `references/` next to the main file, named for their responsibility (`step-1-gather-context.md`, `phase-3-data-model.md`, `checklist.md`). One step, phase, rule set, template or checklist per file.
- Shared rules used by several steps get their own file and are linked, never duplicated.
- Link with relative Markdown links (`[checklist.md](references/checklist.md)`); main files tell Claude to read each file right before the step that needs it, to keep context small.
- Size guide: if a file covers more than one responsibility or grows past ~150 lines, split it.
- Formats that load as a single file (agents, output styles, commands): keep them short and single-purpose. If one needs more structure, turn it into a skill with `references/`.
- See `plugins/toolbox/skills/pr-title-and-description/` and `plugins/examples/skills/hello-skill/` for the pattern.

### README.md MUST always be updated
- In the same change that adds, removes, renames or changes any plugin or component, update README.md:
  the Catalog row (name, invocation, one-line description, link to its guide) and, if affected, Repository layout.

### Manifests
- Keep `version` equal in `plugins/<plugin>/.claude-plugin/plugin.json` and its entry in `.claude-plugin/marketplace.json`; bump it on every content change.
- A new plugin needs its folder under `plugins/`, an entry in `.claude-plugin/marketplace.json`, and a guide in `docs/plugins/`.
- Plugin names must not start with `claude-`, `anthropic-` or `cc-plugin-` (reserved).

### Definition of done
- [ ] Item added under `plugins/<plugin>/...`, split into single-responsibility files (main file + `references/`)
- [ ] Guide written at `docs/<type>/<name>.md` with every template section
- [ ] README.md Catalog (and layout, if needed) updated
- [ ] Versions bumped and equal in both manifests
- [ ] `claude plugin validate --strict .` and `claude plugin validate --strict plugins/<plugin>` pass
