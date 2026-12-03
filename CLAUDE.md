# claude-toolbox

This repository is a Claude Code plugin marketplace. See README.md for layout and conventions.

## Global rules (apply to every change)

### Language
- Write everything in English (en-US): code, docs, skills, agents, commands, hooks, guides, commit messages.

### Every item MUST have a guide
Every plugin and every component (skill, command, agent, hook, MCP server, LSP server, output style, theme, monitor, executable, workflow, user config) added to this repo MUST ship with a step-by-step guide. No item is done without it.

- Location: `docs/<type>/<name>.md`, where `<type>` is one of: `plugins`, `skills`, `commands`, `agents`, `hooks`, `mcp-servers`, `lsp-servers`, `output-styles`, `themes`, `monitors`, `executables`, `workflows`, `user-config`.
- `plugins/examples/` holds one reference example of every component type; copy from it when adding something new.
- Start from `templates/guide.md` and keep all of its sections:
  1. **What it does** — purpose, outputs, and what it never does (side effects, safety limits).
  2. **Requirements** — Claude Code features, MCP servers, CLIs, env vars ("None" if none).
  3. **Installation** — numbered steps: add marketplace, install plugin, restart, verify it is available.
  4. **Usage** — numbered steps to trigger it, what happens, where results go; plus an arguments/options table when it takes any.
  5. **Examples** — at least two concrete, copy-pasteable examples with the expected result.
  6. **Troubleshooting** — common problems and fixes.
  7. **Uninstall**.
- Keep the guide in sync: any change to an item's behavior, arguments or requirements updates its guide in the same change.
- Removing or renaming an item removes or renames its guide too.

### Every resource MUST start from its template
- `templates/` has one template per resource type (index: `templates/README.md`): plugin manifest, skill (`SKILL.md` + `references/`), command, agent, output style, hook, MCP server, LSP server, theme, monitor, executable, workflow, and the guide.
- Copy the template, rename it, and replace every `<placeholder>` and `TODO`. Keep its sections and structure; don't drop the Arguments, Output or Checklist parts.
- If a template is missing for a new resource type, add the template first (with a row in `templates/README.md`), then the resource.
- Improving a template is a separate change that also updates the existing resources built from it.

### Everything MUST be strongly typed
No untyped surface. `npm run check` enforces it; a change is not done until it passes.

- **Code is TypeScript-checked.** Every `.mjs` module starts with `// @ts-check` and is covered by `tsconfig.json` (`strict`, `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `noUnused*`). JSDoc types are used so the plugins run on plain Node without a build step.
  - Annotate every parameter and return type, and declare `@typedef`s for every data shape.
  - Never use `any`; use `unknown` and narrow it with type guards.
  - Validate external input at the boundary: hook stdin, MCP params, CLI args, env vars.
  - Named constants, no magic values.
- **No logic in shell.** Shell files are launchers only (at most 3 code lines) that `exec node` a typed module. Hooks, monitors and executables are typed `.mjs`.
- **Workflows** must be plain JavaScript (the runtime can't parse type annotations), so typing is enforced at runtime:
  - every `agent()` call passes a JSON Schema (`schema:`);
  - results are documented with JSDoc `@typedef`s;
  - `null` results are filtered before use.
- **Markdown resources have typed contracts:**
  - **Frontmatter** follows the typed spec in `scripts/validate-resources.mjs`:
    - required keys, value types and enums are enforced;
    - unknown keys are rejected;
    - `name` must match the file or folder name.
  - **Arguments.** Any resource with an `argument-hint` has an arguments table with exactly `| Argument | Type | Required | Default | Description |`. Types: `string`, `boolean` flag, `enum`: `a` \| `b`, `enum[]` (comma-separated), `integer`, `path`.
  - **Outputs** of a step, command or agent are specified with an exact shape: typed fields, a table with typed columns, or a JSON example.
- **Config** (`plugin.json`, `marketplace.json`, `.mcp.json`, `.lsp.json`, `hooks.json`, `monitors.json`, themes) passes `claude plugin validate --strict`. Every `userConfig` field declares `type`, `title`, `description` and `sensitive`.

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
- [ ] Item created from its template in `templates/`, under `plugins/<plugin>/...`, split into single-responsibility files (main file + `references/`)
- [ ] Strongly typed: typed frontmatter and arguments table, `// @ts-check` code, schema-typed workflow agents, typed `userConfig`
- [ ] Guide written at `docs/<type>/<name>.md` with every template section
- [ ] README.md Catalog (and layout, if needed) updated
- [ ] Versions bumped and equal in both manifests
- [ ] `npm run check` passes: typecheck, resource validation, and `claude plugin validate --strict` for the marketplace and every plugin
