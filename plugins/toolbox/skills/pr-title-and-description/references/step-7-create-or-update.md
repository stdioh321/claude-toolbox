# Step 7: Create or update (only with --create / --update)

1. Ask for explicit confirmation of the final title and body.
2. Write the body to a temporary file (never inline it in the shell command)
   and run one of:

   ```bash
   gh pr create --base <base> --title "<title>" --body-file <tmpfile> [--draft]
   gh pr edit <number> --title "<title>" --body-file <tmpfile>
   ```

3. If the branch isn't pushed yet, tell the user and ask before pushing.
4. Report the PR URL.
