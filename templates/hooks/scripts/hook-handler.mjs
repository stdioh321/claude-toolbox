#!/usr/bin/env node
// @ts-check
// Template hook handler: reads the hook event JSON from stdin, validates it at the
// boundary, does one thing, and never blocks the tool call unless that is the goal.
// Rename to <what-it-does>.mjs and update hooks.json.

/** Exit code that lets the tool call continue. */
const EXIT_CONTINUE = 0;

/**
 * @typedef {{ toolName: string, toolInput: Record<string, unknown> }} HookEvent
 */

/** Pure helpers: narrowing the untrusted event. */
const eventParsing = {
  /**
   * @param {unknown} value
   * @returns {value is Record<string, unknown>}
   */
  isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  },

  /**
   * @param {string} rawEvent hook event JSON from stdin
   * @returns {HookEvent | null} null when the input is not a valid event
   */
  parse(rawEvent) {
    /** @type {unknown} */
    let event;
    try {
      event = JSON.parse(rawEvent);
    } catch {
      return null;
    }
    if (!eventParsing.isRecord(event) || typeof event['tool_name'] !== 'string') return null;
    const toolInput = eventParsing.isRecord(event['tool_input']) ? event['tool_input'] : {};
    return { toolName: event['tool_name'], toolInput };
  },
};

/** @returns {Promise<string>} */
async function readStdin() {
  /** @type {Buffer[]} */
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * TODO: the hook's single responsibility.
 * @param {HookEvent} event
 * @returns {Promise<void>}
 */
async function handle(event) {
  process.stderr.write(`hook-handler: received ${event.toolName}\n`);
}

/** @returns {Promise<void>} */
async function main() {
  const event = eventParsing.parse(await readStdin());
  if (event) await handle(event);
}

main()
  .catch((/** @type {unknown} */ error) => {
    process.stderr.write(`hook-handler: ${error instanceof Error ? error.message : String(error)}\n`);
  })
  .finally(() => process.exit(EXIT_CONTINUE));
