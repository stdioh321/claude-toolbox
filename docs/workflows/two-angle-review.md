# two-angle-review

> Type: workflow · Plugin: `examples` · Source: [`plugins/examples/workflows/two-angle-review.js`](../../plugins/examples/workflows/two-angle-review.js)

## What it does

Reference example of a plugin **workflow**: a JavaScript script that orchestrates several subagents in a fixed order. Two agents review your uncommitted git diff in parallel, one for correctness bugs and one for readability. A third agent merges both lists, removes duplicates and orders the result by severity. Every agent returns schema-validated findings (`file`, `line`, `severity`, `message`), so the result is a typed `{ findings: [...] }` object. If there are no findings, the merge step is skipped.

All agents are told to stay read-only. Workflows spawn several agents, so they cost more tokens than a single prompt.

## Requirements

- Run it inside a git repository that has uncommitted changes.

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
4. Verify: type `/two-angle` and check that `/examples:two-angle-review` is listed.

## Usage

1. Make some changes in a git repo (don't commit them).
2. Run `/examples:two-angle-review`.
3. Approve the workflow when Claude Code asks. Watch progress with `/workflows`.
4. The merged review is returned when both phases (Review, Merge) finish.

## Examples

### Review uncommitted work

```text
/examples:two-angle-review
```

Returns one merged list of bugs and readability notes, each with `file:line`.

### Use it as a starting point

Copy the file and change `REVIEW_ANGLES`, for example to add a `{ key: 'security', prompt: '...' }` angle. Each angle runs as one more parallel agent.

## How to build your own

Start from the template [`templates/workflow/workflow.js`](../../templates/workflow/workflow.js) and keep its structure (see the rules in `CLAUDE.md`). Then:

1. Create `plugins/<plugin>/workflows/<name>.js`.
2. Start it with `export const meta = { name, description, phases }`, a plain literal.
3. Use `agent(prompt, opts)`, `parallel([...])`, `pipeline(...)` and `phase(title)`, and `return` the result.
4. Type every result: pass a JSON Schema as `schema:` to **every** `agent()` call, document the shapes with JSDoc `@typedef`, and `.filter(Boolean)` results (skipped or failed agents return `null`). Scripts must stay plain JavaScript: type annotations don't parse.
5. Keep fan-out small; every `agent()` call is a full subagent run.

## Troubleshooting

| Problem | Fix |
|---|---|
| Workflow not listed | Update Claude Code and restart; check `claude plugin validate plugins/examples` lists `workflows`. |
| Empty review | There were no uncommitted changes to review. |

## Uninstall

```bash
claude plugin uninstall examples@claude-toolbox
```

To keep the plugin but turn it off temporarily: `claude plugin disable examples@claude-toolbox`.
