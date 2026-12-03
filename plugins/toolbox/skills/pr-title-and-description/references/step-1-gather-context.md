# Step 1: Gather context

Run (read-only):

```bash
git branch --show-current
git remote -v
gh pr view --json number,title,body,baseRefName,url 2>/dev/null   # existing PR, if any
git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null              # default branch
git log --oneline <base>..HEAD
git diff --stat <base>...HEAD
git diff <base>...HEAD
git status --short
```

- Use the three-dot diff (`<base>...HEAD`): only what this branch adds.
- If there are uncommitted changes, warn that they are not part of the PR.
- If the branch has no commits ahead of base, stop and say so.
- For very large diffs, read `--stat` first, then the most important files in full,
  and skim generated files, lockfiles and snapshots.
