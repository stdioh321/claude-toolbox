# examples-hello

> Type: executable (bin/) · Plugin: `examples` · Source: [`plugins/examples/bin/examples-hello`](../../plugins/examples/bin/examples-hello)

## What it does

Reference example of a plugin **executable**. Files in a plugin's `bin/` folder are added to the Bash tool's `PATH` while the plugin is enabled, so Claude (and your `!` shell commands) can run them as bare commands. `examples-hello` prints a greeting and the plugin root path.

## Requirements

- `bash`. Executables are not installed on claude.ai or Cowork.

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
4. Verify: ask Claude to run `examples-hello`; it should print the greeting.

## Usage

1. Claude runs it through the Bash tool: `examples-hello [name]`.
2. You can run it yourself from the prompt with the `!` prefix.

## Examples

### Run it from the prompt

```text
! examples-hello Ada
```

Output:

```text
Hello, Ada! This line came from the examples plugin's bin/examples-hello.
Plugin root: /home/you/.claude/plugins/cache/.../examples
```

### Let Claude use it

```text
Run examples-hello with my name
```

## How to build your own

1. Put an executable file in `plugins/<plugin>/bin/` (with a shebang line, then `chmod +x`).
2. Give it a unique, prefixed name so it can't shadow system commands (plugin `bin/` comes after your own `PATH`).
3. Use `${CLAUDE_PLUGIN_ROOT}` inside the script to find other plugin files.

## Troubleshooting

| Problem | Fix |
|---|---|
| `command not found` | Restart Claude Code after installing; check the file is executable in the plugin cache. |
| Another command with the same name runs | Your `PATH` wins over plugin `bin/`; rename the executable. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
