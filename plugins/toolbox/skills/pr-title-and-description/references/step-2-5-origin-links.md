# Step 2.5: Resolve the task origin links

The description **must start** with links to where the work came from: the task
(Jira issue, GitHub/GitLab issue, Linear issue, etc.) and, when it exists, its
parent epic. Resolve each link from the first source that has it:

1. **The user**: a link given in the request or earlier in the conversation.
2. **Existing text**: full URLs already present in the existing PR body, commit
   messages or branch description (e.g. `https://<site>.atlassian.net/browse/ABC-123`).
3. **Jira via the Atlassian connector** (if available): fetch the issue by its key to
   get its URL (`<site>/browse/<KEY>`), its title, and its **parent epic** (`parent`
   field, or the "Epic Link" field on older projects). Add the epic link too.
4. **GitHub issues**: `#123` → `https://github.com/<owner>/<repo>/issues/123`
   (owner/repo from `git remote -v`); `gh issue view 123 --json url,title` confirms it.
5. **Configured base URL**: a Jira base URL from the `JIRA_BASE_URL` env var or the
   repo's CLAUDE.md/CONTRIBUTING.md → `<JIRA_BASE_URL>/browse/<KEY>`.
6. **Not resolvable**: keep the plain ID and add `TODO: add link to ABC-123`.
   Never guess a domain.

If no task ID or link exists at all, omit the Origin line (don't invent one).
