# claude-toolbox

A personal toolbox of [Claude Code](https://code.claude.com) extensions that also works as a **Claude Code plugin marketplace**. Extensions include skills, agents, slash commands, hooks, MCP servers and more. Add this repository as a marketplace, then install the plugins you want.

| Plugin | What it is | Install |
|---|---|---|
| `toolbox` | The real tools: skills, agents, commands and hooks for everyday work | `claude plugin install toolbox@claude-toolbox` |
| `examples` | One minimal, working example of **every** plugin component type, for reference and copy-paste | `claude plugin install examples@claude-toolbox` |

## Install

```bash
# 1. Add the marketplace (GitHub)
claude plugin marketplace add stdioh321/claude-toolbox

# 2. Install one or more plugins
claude plugin install toolbox@claude-toolbox
claude plugin install examples@claude-toolbox

# 3. Restart Claude Code
```

Or, from inside a Claude Code session:

```text
/plugin marketplace add stdioh321/claude-toolbox
/plugin install toolbox@claude-toolbox
```

To try a local checkout instead of GitHub:

```bash
claude plugin marketplace add /path/to/claude-toolbox
```

Pull new versions with `claude plugin marketplace update claude-toolbox` followed by `claude plugin update <plugin>@claude-toolbox`.

## Catalog

Every item has a step-by-step guide in [`docs/`](docs/) covering what it does, how to install it, how to use it, and examples.

### Plugin: `toolbox`

Guide: [docs/plugins/toolbox.md](docs/plugins/toolbox.md)

#### Skills

| Skill | Invoke | Description | Guide |
|---|---|---|---|
| [knowledge-base-builder](plugins/toolbox/skills/knowledge-base-builder/SKILL.md) | `/toolbox:knowledge-base-builder [create\|update\|refresh] [--scope=...] [--domain=...] [--sources=...] [--dry-run]` | Builds and maintains a versioned `knowledge/` folder and root `CLAUDE.md` for multi-repository projects: architecture, data model, integrations, glossary, decisions and business rules. Extracts explicit and implicit rules from code, migrations, tests, Jira, Confluence and the database, rates the confidence of each one and flags inconsistencies. Read-only on source code and database. | [Guide](docs/skills/knowledge-base-builder.md) |
| [pr-title-and-description](plugins/toolbox/skills/pr-title-and-description/SKILL.md) | `/toolbox:pr-title-and-description [base] [--create\|--update] [--draft]` | Writes a PR title and description from the real branch diff using industry best practices: description starts with links to the task origin (Jira task and epic, GitHub issue); specific imperative title in the repo's convention (≤ 72 chars), summary with the why, changes, how to test, screenshots, risks, review notes and linked issues. Detects PR templates, title conventions and ticket IDs; never invents test results; creates/updates the PR with `gh` only after confirmation. | [Guide](docs/skills/pr-title-and-description.md) |

#### Agents

_None yet._

#### Commands

_None yet._

#### Hooks

_None yet._

### Plugin: `examples`

Guide: [docs/plugins/examples.md](docs/plugins/examples.md)

| Component | Example | Invoke / activation | What it shows | Guide |
|---|---|---|---|---|
| Skill | [hello-skill](plugins/examples/skills/hello-skill/SKILL.md) | `/examples:hello-skill [topic]` or "hello skill" | Frontmatter, `$ARGUMENTS`, `${user_config.*}`, auto-loading by description | [Guide](docs/skills/hello-skill.md) |
| Command | [hello-command](plugins/examples/commands/hello-command.md) | `/examples:hello-command [instructions]` | Legacy command layout, `allowed-tools`, inline shell output | [Guide](docs/commands/hello-command.md) |
| Agent | [code-explainer](plugins/examples/agents/code-explainer.md) | `@agent-examples:code-explainer ...` or by delegation | Read-only subagent with tool allow-list and model choice | [Guide](docs/agents/code-explainer.md) |
| Hook | [log-file-edits](plugins/examples/hooks/hooks.json) | Automatic on `PostToolUse` (`Write\|Edit`) | `hooks.json`, stdin event JSON, `${CLAUDE_PLUGIN_DATA}` | [Guide](docs/hooks/log-file-edits.md) |
| MCP server | [hello](plugins/examples/.mcp.json) | Tool `mcp__plugin_examples_hello__greet` | Zero-dependency stdio MCP server, user config via env | [Guide](docs/mcp-servers/hello.md) |
| LSP server | [bash](plugins/examples/.lsp.json) | Automatic for `.sh`/`.bash` files | `.lsp.json` with `extensionToLanguage` | [Guide](docs/lsp-servers/bash.md) |
| Output style | [concise-reviewer](plugins/examples/output-styles/concise-reviewer.md) | `/output-style` → `examples:concise-reviewer` | Custom response style keeping coding instructions | [Guide](docs/output-styles/concise-reviewer.md) |
| Theme (experimental) | [Toolbox Midnight](plugins/examples/themes/toolbox-midnight.json) | `/theme` → Toolbox Midnight | Theme based on `dark` with a color override | [Guide](docs/themes/toolbox-midnight.md) |
| Monitor (experimental) | [git-change-watcher](plugins/examples/monitors/monitors.json) | Starts on `hello-skill` invoke | Background watcher whose output reaches Claude as notifications | [Guide](docs/monitors/git-change-watcher.md) |
| Executable | [examples-hello](plugins/examples/bin/examples-hello) | `examples-hello [name]` in Bash | `bin/` added to the Bash tool's `PATH` | [Guide](docs/executables/examples-hello.md) |
| Workflow | [two-angle-review](plugins/examples/workflows/two-angle-review.js) | `/examples:two-angle-review` | Multi-agent orchestration: parallel review, then merge | [Guide](docs/workflows/two-angle-review.md) |
| User config | [greeting_name](plugins/examples/.claude-plugin/plugin.json) | Prompted on enable; `/plugin configure` | `userConfig` consumed by a skill and an MCP server | [Guide](docs/user-config/examples-user-config.md) |

## Repository layout

```text
claude-toolbox/
├── .claude-plugin/
│   └── marketplace.json              # Marketplace catalog: lists every plugin in this repo
├── plugins/
│   ├── toolbox/                      # The "toolbox" plugin (real tools)
│   │   ├── .claude-plugin/plugin.json
│   │   ├── skills/                   # skills/<name>/SKILL.md
│   │   │   ├── knowledge-base-builder/     # SKILL.md + references/ (one file per phase/rule set)
│   │   │   └── pr-title-and-description/   # SKILL.md + references/ (one file per step)
│   │   ├── agents/                   # agents/<name>.md
│   │   ├── commands/                 # commands/<name>.md
│   │   └── hooks/                    # hooks/hooks.json (+ scripts)
│   └── examples/                     # The "examples" plugin (one of every component)
│       ├── .claude-plugin/plugin.json    # Manifest + userConfig example
│       ├── .mcp.json                     # MCP server config
│       ├── .lsp.json                     # LSP server config
│       ├── skills/hello-skill/SKILL.md + references/
│       ├── commands/hello-command.md
│       ├── agents/code-explainer.md
│       ├── hooks/hooks.json + hooks/scripts/log-file-edits.sh
│       ├── mcp/hello-server.mjs
│       ├── output-styles/concise-reviewer.md
│       ├── themes/toolbox-midnight.json
│       ├── monitors/monitors.json + monitors/scripts/git-change-watcher.sh
│       ├── bin/examples-hello
│       └── workflows/two-angle-review.js
├── docs/                             # Step-by-step guide for every item (required)
│   ├── TEMPLATE.md                   # Template every guide must follow
│   ├── plugins/                      # toolbox.md, examples.md
│   ├── skills/  commands/  agents/  hooks/
│   ├── mcp-servers/  lsp-servers/  output-styles/  themes/
│   └── monitors/  executables/  workflows/  user-config/
├── CLAUDE.md                         # Contribution rules for Claude Code sessions in this repo
└── README.md
```

## Adding content

All content is written in English (en-US). The quickest start is to copy the matching file from `plugins/examples/` and adapt it.

Resources are split into **small Markdown files with one responsibility each**: a main file (e.g. `SKILL.md`) that holds the frontmatter, principles, arguments and an index of the other files, plus one file per step, phase, rule set, template or checklist in `references/`. The main file tells Claude to read each file right before the step that needs it. Single-file formats (agents, output styles, commands) stay short and single-purpose. See [`CLAUDE.md`](CLAUDE.md) for the full rule.

```text
skills/<skill-name>/
├── SKILL.md                     # orchestrator: frontmatter, principles, arguments, file index
└── references/
    ├── step-1-<responsibility>.md
    ├── step-2-<responsibility>.md
    └── checklist.md
```

| Type | Where (inside `plugins/<plugin>/`) | Format | Guide folder |
|---|---|---|---|
| Skill | `skills/<name>/SKILL.md` + `skills/<name>/references/*.md` | Main file: frontmatter (`name`, `description`, optional `argument-hint`) + file index; one responsibility per file in `references/` | `docs/skills/` |
| Command | `commands/<name>.md` | Markdown prompt, optional frontmatter (`description`, `argument-hint`, `allowed-tools`); invoked as `/<plugin>:<name>` | `docs/commands/` |
| Agent | `agents/<name>.md` | Frontmatter (`name`, `description`, optional `tools`, `model`); body is the system prompt | `docs/agents/` |
| Hook | `hooks/hooks.json` (+ `hooks/scripts/`) | `{"hooks": {<Event>: [...]}}`; scripts via `"${CLAUDE_PLUGIN_ROOT}/..."` (quoted) | `docs/hooks/` |
| MCP server | `.mcp.json` | `{"mcpServers": {<name>: {command, args, env}}}` or `{type: "http", url}` | `docs/mcp-servers/` |
| LSP server | `.lsp.json` | `{<name>: {command, args, extensionToLanguage}}` | `docs/lsp-servers/` |
| Output style | `output-styles/<name>.md` | Frontmatter (`name`, `description`, `keep-coding-instructions`) | `docs/output-styles/` |
| Theme | `themes/<slug>.json` | `{name, base, overrides}` (experimental) | `docs/themes/` |
| Monitor | `monitors/monitors.json` | `[{name, description, command, when}]` (experimental) | `docs/monitors/` |
| Executable | `bin/<name>` | Executable file with a shebang (`chmod +x`) | `docs/executables/` |
| Workflow | `workflows/<name>.js` | `export const meta = {...}` + `agent()`/`parallel()` orchestration | `docs/workflows/` |
| User config | `userConfig` in `.claude-plugin/plugin.json` | `{<key>: {type, title, description, sensitive}}` | `docs/user-config/` |

Every item **must** ship with a step-by-step guide at `docs/<type>/<name>.md`, written from [`docs/TEMPLATE.md`](docs/TEMPLATE.md) and containing all of its sections: What it does, Requirements, Installation, Usage (with an arguments table if any), Examples (at least two), Troubleshooting and Uninstall.

After adding or changing anything:

1. Write or update its guide in `docs/` (same change as the code).
2. Add or update its row in the [Catalog](#catalog) section of this README, linking the guide.
3. Bump `version` in both `plugins/<plugin>/.claude-plugin/plugin.json` and the matching entry in `.claude-plugin/marketplace.json` (keep them equal).
4. Validate:

   ```bash
   claude plugin validate --strict .
   claude plugin validate --strict plugins/<plugin>
   ```

### Adding another plugin

To ship a separate, independently installable plugin, create `plugins/<plugin-name>/` with its own `.claude-plugin/plugin.json` and component folders. Then:

1. Add an entry to the `plugins` array in `.claude-plugin/marketplace.json`.
2. Write its guide at `docs/plugins/<plugin-name>.md`.
3. Add a `### Plugin: <plugin-name>` section to the Catalog.

Plugin names must not start with `claude-`, `anthropic-` or `cc-plugin-` (reserved names).
