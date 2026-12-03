#!/usr/bin/env node
// @ts-check
// Template monitor: polls something and prints ONE line per meaningful change.
// Every stdout line reaches Claude as a notification. Always has a stop condition.
import { setTimeout as sleep } from 'node:timers/promises';

/** Poll interval in ms (TODO: set; 30 s here). */
const POLL_INTERVAL_MS = 30_000;
/** Max polls before exiting (TODO: set; 60 x 30 s = ~30 min). */
const MAX_POLLS = 60;
/** Prefix of every notification line. */
const MONITOR_NAME = '<monitor-name>';

/**
 * TODO: read the watched state (file, command output, HTTP status...).
 * @returns {Promise<string>}
 */
async function readState() {
  return 'unchanged';
}

/** @returns {Promise<void>} */
async function main() {
  /** @type {string | null} */
  let lastState = null;
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    const state = await readState();
    if (state !== lastState) {
      process.stdout.write(`${MONITOR_NAME}: ${state}\n`);
      lastState = state;
    }
    await sleep(POLL_INTERVAL_MS);
  }
}

main().catch((/** @type {unknown} */ error) => {
  process.stderr.write(`${MONITOR_NAME}: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
