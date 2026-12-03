# Phase 0: Discovery

1. List the repositories in the root folder (directories containing `.git`).
2. For each repo, identify:
   - language, framework, and version (package.json, pom.xml, build.gradle,
     requirements.txt, pyproject.toml, go.mod, *.csproj, etc.);
   - type (API, frontend, worker, library, infra);
   - migration tool and where migrations live;
   - test folder and test framework.
3. Check which external sources are available:
   - Is the Atlassian connector (Jira/Confluence) available? Which project/space?
   - Is a database MCP available? Test a metadata query (list tables).
4. If something essential is missing (Jira project key, Confluence space,
   which repo owns the database), ask the user in a single message.
   If there's no answer, continue with what exists and record the gap.
5. Write the results to `knowledge/_inventory.md`.
   In `update` mode, only check that repos and sources are still the same
   and record any differences.
