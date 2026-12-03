#!/usr/bin/env bash
# Example monitor: every POLL_INTERVAL_SECONDS, prints a line when the count of
# uncommitted files in the current git repo changes. Each printed line reaches
# Claude as a notification. Stops by itself after MAX_POLLS checks.
set -uo pipefail

readonly POLL_INTERVAL_SECONDS=30   # how often to check git status
readonly MAX_POLLS=60               # stop after ~30 minutes so it never runs forever

git rev-parse --is-inside-work-tree >/dev/null 2>&1 || { echo "git-change-watcher: not a git repository, exiting"; exit 0; }

last_count=""
for _ in $(seq 1 "${MAX_POLLS}"); do
  count="$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')"
  if [[ "${count}" != "${last_count}" ]]; then
    echo "git-change-watcher: ${count} uncommitted file(s)"
    last_count="${count}"
  fi
  sleep "${POLL_INTERVAL_SECONDS}"
done
