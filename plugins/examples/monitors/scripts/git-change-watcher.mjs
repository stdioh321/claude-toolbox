#!/usr/bin/env node
// @ts-check
// Example monitor: every POLL_INTERVAL_MS, prints a line when the count of uncommitted
// files in the current git repo changes. Each printed line reaches Claude as a
// notification. Stops by itself after MAX_POLLS checks.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as sleep } from 'node:timers/promises';

const execFileAsync = promisify(execFile);

/** How often to check git status (30 seconds). */
const POLL_INTERVAL_MS = 30_000;
/** Stop after ~30 minutes (60 polls x 30 s) so the monitor never runs forever. */
const MAX_POLLS = 60;
/** Prefix of every line, so Claude knows which monitor sent it. */
const MONITOR_NAME = 'git-change-watcher';

/** Side effects: git calls. */
const git = {
  /** @returns {Promise<boolean>} */
  async isInsideWorkTree() {
    try {
      const { stdout } = await execFileAsync('git', ['rev-parse', '--is-inside-work-tree']);
      return stdout.trim() === 'true';
    } catch {
      return false;
    }
  },

  /** @returns {Promise<number>} number of uncommitted (modified, staged or untracked) files */
  async countUncommittedFiles() {
    const { stdout } = await execFileAsync('git', ['status', '--porcelain']);
    return stdout.split('\n').filter(Boolean).length;
  },
};

/**
 * Prints one notification line for Claude.
 * @param {string} message
 * @returns {void}
 */
function notify(message) {
  process.stdout.write(`${MONITOR_NAME}: ${message}\n`);
}

/** @returns {Promise<void>} */
async function main() {
  if (!(await git.isInsideWorkTree())) {
    notify('not a git repository, exiting');
    return;
  }
  /** @type {number | null} */
  let lastCount = null;
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    const count = await git.countUncommittedFiles();
    if (count !== lastCount) {
      notify(`${count} uncommitted file(s)`);
      lastCount = count;
    }
    await sleep(POLL_INTERVAL_MS);
  }
}

main().catch((/** @type {unknown} */ error) => {
  process.stderr.write(`${MONITOR_NAME}: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
