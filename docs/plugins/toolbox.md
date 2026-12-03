# toolbox

> Type: plugin · Marketplace: `claude-toolbox` · Source: [`plugins/toolbox/`](../../plugins/toolbox/)

## What it does

The general-purpose plugin of this marketplace. It bundles every skill, agent, command and hook in `plugins/toolbox/` into a single install. See the [Catalog](../../README.md#catalog) for the full list of what it contains, each with its own guide.

## Requirements

- Claude Code with plugin support (`claude plugin --help` must work).
- Per-item requirements are listed in each item's guide.

## Installation

1. Add the marketplace:

   ```bash
   claude plugin marketplace add stdioh321/claude-toolbox
   ```

   Or, from a local checkout: `claude plugin marketplace add /path/to/claude-toolbox`.

2. Install the plugin:

   ```bash
   claude plugin install toolbox@claude-toolbox
   ```

   Inside a session you can use `/plugin install toolbox@claude-toolbox` instead.

3. Restart Claude Code (or start a new session).
4. Verify: `claude plugin list` shows `toolbox@claude-toolbox` as enabled, and typing `/toolbox:` lists its skills and commands.

## Usage

1. Skills and commands are namespaced: `/toolbox:<name>`.
2. Skills can also trigger automatically when your request matches their description.
3. Agents appear in `/agents` and can be picked by Claude for delegated work.
4. Hooks run automatically on their configured events once the plugin is enabled.

## Examples

### Install and run a skill

```bash
claude plugin marketplace add stdioh321/claude-toolbox
claude plugin install toolbox@claude-toolbox
claude
```

```text
/toolbox:knowledge-base-builder create
/toolbox:pr-title-and-description --create
```

### Update to the latest version

```bash
claude plugin marketplace update claude-toolbox
claude plugin update toolbox@claude-toolbox
```

### Temporarily disable it

```bash
claude plugin disable toolbox@claude-toolbox
claude plugin enable toolbox@claude-toolbox
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `/toolbox:...` commands don't appear | Restart Claude Code after installing or updating; check `claude plugin list`. |
| Update didn't pick up new content | Run `claude plugin marketplace update claude-toolbox` before `claude plugin update`. |

## Uninstall

```bash
claude plugin uninstall toolbox@claude-toolbox
claude plugin marketplace remove claude-toolbox   # optional: also remove the marketplace
```
