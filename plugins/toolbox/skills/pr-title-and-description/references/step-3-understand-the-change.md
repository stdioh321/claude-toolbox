# Step 3: Understand the change

Classify the change before writing:

- **Type**: feature, fix, refactor, performance, docs, tests, build/CI, chore, revert.
- **Why**: the problem or need. Take it from the ticket, commit bodies, code comments
  or the user. If you can't find it, ask the user one short question; if there's
  no answer, write `TODO: why is this change needed?`.
- **What**: the 2–6 most important changes, grouped by behavior, not by file.
- **Impact**: user-visible behavior, API/contract changes, DB migrations,
  config/env vars, feature flags, dependencies, performance, security.
- **Risk**: breaking changes, data migrations, rollout/rollback needs.
- **Size**: if the diff is large (roughly > 400 changed lines of non-generated code
  or several unrelated concerns), say so and suggest how it could be split.
  Don't refuse to write the description.
