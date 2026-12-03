# Toolbox Midnight

> Type: theme (experimental) · Plugin: `examples` · Source: [`plugins/examples/themes/toolbox-midnight.json`](../../plugins/examples/themes/toolbox-midnight.json)

## What it does

Reference example of a plugin **theme** (an experimental feature). "Toolbox Midnight" starts from the built-in dark theme and changes the Claude accent color to `#7aa2f7`.

Plugin themes are read-only: you can select it, not edit it in place.

## Requirements

- A terminal with true-color support for the exact accent color.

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
4. Verify: run `/theme` and check that `Toolbox Midnight` is listed.

## Usage

1. Run `/theme`.
2. Pick `Toolbox Midnight`.
3. To go back, run `/theme` again and pick another theme.

## Examples

### Select it

```text
/theme
```

Choose **Toolbox Midnight**.

### Make your own variant

Copy `themes/toolbox-midnight.json` into your own plugin and change it:

```json
{ "name": "My Theme", "base": "light", "overrides": { "claude": "#d97757" } }
```

## How to build your own

Start from the template [`templates/theme/theme.json`](../../templates/theme/theme.json) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/themes/<slug>.json` with `name`, `base` (`dark` or `light`) and `overrides` (color tokens to hex values).
2. To use a different folder, set `experimental.themes` in `plugin.json`.

## Troubleshooting

| Problem | Fix |
|---|---|
| Theme not listed | Themes are experimental; update Claude Code (`claude update`) and restart. |
| Colors look off | Your terminal may not support true color. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
