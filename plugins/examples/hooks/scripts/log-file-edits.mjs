#!/usr/bin/env node
// @ts-check
// Example PostToolUse hook: appends "<timestamp> <tool> <file>" to edits.log in the
// plugin's data folder. Reads the hook event JSON from stdin. Never blocks the tool
// call: every failure is logged to stderr and the process still exits 0.
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** Keep only the newest entries so the log never grows forever. */
const MAX_LOG_LINES = 1000;
/** Log file name inside the plugin data folder. */
const LOG_FILE_NAME = 'edits.log';
/** Placeholder used when the event lacks a tool name or file path. */
const UNKNOWN_VALUE = 'unknown';

/**
 * @typedef {{ toolName: string, filePath: string }} EditEvent
 */

/** Pure helpers: narrowing and formatting. */
const eventParsing = {
  /**
   * @param {unknown} value
   * @returns {value is Record<string, unknown>}
   */
  isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  },

  /**
   * Extracts the tool name and file path from a PostToolUse event.
   * @param {string} rawEvent Hook event JSON from stdin.
   * @returns {EditEvent | null} null when the input is not a JSON object.
   */
  parse(rawEvent) {
    /** @type {unknown} */
    let event;
    try {
      event = JSON.parse(rawEvent);
    } catch {
      return null;
    }
    if (!eventParsing.isRecord(event)) return null;
    const toolInput = eventParsing.isRecord(event['tool_input']) ? event['tool_input'] : {};
    const toolName = typeof event['tool_name'] === 'string' ? event['tool_name'] : UNKNOWN_VALUE;
    const filePath = typeof toolInput['file_path'] === 'string' ? toolInput['file_path'] : UNKNOWN_VALUE;
    return { toolName, filePath };
  },

  /**
   * @param {EditEvent | null} event
   * @param {Date} at
   * @returns {string}
   */
  formatEntry(event, at) {
    const timestamp = at.toISOString();
    return event ? `${timestamp} ${event.toolName} ${event.filePath}` : `${timestamp} unparsable-event ${UNKNOWN_VALUE}`;
  },
};

/** Side effects: stdin and the log file. */
const io = {
  /** @returns {Promise<string>} */
  async readStdin() {
    /** @type {Buffer[]} */
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk));
    return Buffer.concat(chunks).toString('utf8');
  },

  /** @returns {string} */
  logDirectory() {
    return process.env['CLAUDE_PLUGIN_DATA'] ?? join(homedir(), '.claude', 'plugins', 'data', 'examples');
  },

  /**
   * Appends one entry and trims the file to MAX_LOG_LINES.
   * @param {string} logFile
   * @param {string} entry
   * @returns {Promise<void>}
   */
  async appendCapped(logFile, entry) {
    await appendFile(logFile, `${entry}\n`, 'utf8');
    const lines = (await readFile(logFile, 'utf8')).split('\n').filter(Boolean);
    if (lines.length > MAX_LOG_LINES) {
      await writeFile(logFile, `${lines.slice(-MAX_LOG_LINES).join('\n')}\n`, 'utf8');
    }
  },
};

/** @returns {Promise<void>} */
async function main() {
  const logDirectory = io.logDirectory();
  await mkdir(logDirectory, { recursive: true });
  const entry = eventParsing.formatEntry(eventParsing.parse(await io.readStdin()), new Date());
  await io.appendCapped(join(logDirectory, LOG_FILE_NAME), entry);
}

main()
  .catch((/** @type {unknown} */ error) => {
    process.stderr.write(`log-file-edits: ${error instanceof Error ? error.message : String(error)}\n`);
  })
  .finally(() => process.exit(0));
