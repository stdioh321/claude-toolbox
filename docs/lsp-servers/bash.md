# bash (LSP server)

> Type: LSP server · Plugin: `examples` · Source: [`plugins/examples/.lsp.json`](../../plugins/examples/.lsp.json)

## What it does

Reference example of a plugin **LSP server**. It wires `bash-language-server` to `.sh` and `.bash` files, so Claude gets language-server code intelligence for shell scripts: diagnostics, go-to-definition and references.

The plugin only configures the server. It does **not** install the binary.

## Requirements

- `bash-language-server` on your `PATH`:

  ```bash
  npm install -g bash-language-server
  bash-language-server --version
  ```

## Installation

1. Add the marketplace (skip if already added):

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

2. Install the plugin that ships it:

   ```bash
   claude plugin install examples@claude-toolbox
   ```

3. Restart Claude Code (or start a new session).
4. Verify: open a project with `.sh` files and run `/plugin`; the `examples` plugin should show no LSP errors. If the binary is missing, the error appears there.

## Usage

1. Install `bash-language-server` (see Requirements).
2. Work on shell scripts as usual. Claude Code starts the server the first time it touches a `.sh`/`.bash` file.
3. Claude can now see diagnostics after edits and navigate symbols with the LSP tool.

## Examples

### Get diagnostics after an edit

```text
Edit scripts/deploy.sh to add a function that checks the AWS profile, then fix any shell diagnostics
```

### Navigate symbols

```text
Find every place the function load_env is called in the shell scripts
```

## How to build your own

Start from the template [`templates/lsp-server/.lsp.json`](../../templates/lsp-server/.lsp.json) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Add `plugins/<plugin>/.lsp.json` (or `lspServers` in `plugin.json`) mapping a server name to `command`, optional `args`, and `extensionToLanguage` (`{".ext": "languageId"}`). No `lspServers` wrapper in `.lsp.json`.
2. Document how users install the binary: the plugin can't install it.

## Troubleshooting

| Problem | Fix |
|---|---|
| "Executable not found" in `/plugin` errors | Install `bash-language-server` and make sure it is on `PATH`; restart Claude Code. |
| You don't want the LSP | Disable the plugin, or remove `.lsp.json` from your fork. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
