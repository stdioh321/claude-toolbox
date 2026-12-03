# code-explainer

> Type: agent · Plugin: `examples` · Source: [`plugins/examples/agents/code-explainer.md`](../../plugins/examples/agents/code-explainer.md)

## What it does

Reference example of a plugin **agent** (subagent). `code-explainer` is a read-only agent that explains how a file, function or module works. It answers in a fixed structure (Purpose, Flow, Key types/data, Gotchas) and cites every claim as `path:line`.

It can only use `Read`, `Grep` and `Glob`, so it can't edit files or run commands. It runs on `haiku` to keep walkthroughs cheap.

## Requirements

- None.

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
4. Verify: run `/agents` and check that `examples:code-explainer` is listed.

## Usage

1. Ask Claude to explain code: Claude may delegate to the agent when the request matches its description.
2. To force it, mention the agent: `@agent-examples:code-explainer <what to explain>`.
3. The agent runs in its own context window and sends back only its explanation, which keeps your main conversation short.

## Examples

### Explicit invocation

```text
@agent-examples:code-explainer explain how src/auth/session.ts creates and refreshes sessions
```

### Implicit delegation

```text
Use the code-explainer agent to walk me through the payment retry logic
```

## How to build your own

Start from the template [`templates/agent.md`](../../templates/agent.md) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/agents/<agent-name>.md`.
2. Frontmatter: `name`, `description` (when to delegate), optional `tools` (allow-list), `model` (`haiku`, `sonnet`, `opus`, `inherit`).
3. The Markdown body is the agent's system prompt: role, rules, output format.
4. Plugin agents ignore `permissionMode`, `hooks`, `mcpServers` and `initialPrompt` in frontmatter.

## Troubleshooting

| Problem | Fix |
|---|---|
| Agent not in `/agents` | Restart Claude Code after installing. |
| Agent tries to edit files | It can't: `tools` only allows Read, Grep and Glob. Use the main session for edits. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
