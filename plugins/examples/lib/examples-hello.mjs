#!/usr/bin/env node
// @ts-check
// Implementation of the examples plugin executable `bin/examples-hello`.
// Usage: examples-hello [name]

/** Name used when no argument is given. */
const DEFAULT_NAME = 'there';
/** Shown when the script runs outside Claude Code. */
const PLUGIN_ROOT_NOT_SET = '<not set outside Claude Code>';

/**
 * @param {readonly string[]} cliArguments arguments after the script path
 * @returns {string}
 */
function resolveName(cliArguments) {
  const name = cliArguments[0]?.trim();
  return name ? name : DEFAULT_NAME;
}

const name = resolveName(process.argv.slice(2));
process.stdout.write(`Hello, ${name}! This line came from the examples plugin's bin/examples-hello.\n`);
process.stdout.write(`Plugin root: ${process.env['CLAUDE_PLUGIN_ROOT'] ?? PLUGIN_ROOT_NOT_SET}\n`);
