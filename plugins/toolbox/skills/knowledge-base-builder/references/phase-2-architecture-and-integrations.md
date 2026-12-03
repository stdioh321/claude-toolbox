# Phase 2: Architecture and integrations

For each repo (one at a time; use a subagent if the repo is large):

1. Entry points: routes/controllers, queue consumers, scheduled jobs,
   CLIs, event handlers.
2. Main layers and modules, and what each one does.
3. How the repos communicate: HTTP calls, queues/topics, shared database,
   shared libraries. Look for service URLs, queue names, and HTTP clients.
4. External integrations (payments, email, ERPs, third-party APIs).

Write to `architecture.md` (a section per repo + a Mermaid diagram of
communication between repos) and to `integrations.md` (a section per
integration: direction, protocol, code location, error handling).
