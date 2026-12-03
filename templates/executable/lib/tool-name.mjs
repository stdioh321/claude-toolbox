#!/usr/bin/env node
// @ts-check
// Template plugin executable. bin/<tool-name> launches this file; it is on the Bash
// tool's PATH while the plugin is enabled. Usage: <tool-name> <argument>

/** Exit code for invalid usage (sysexits EX_USAGE). */
const EXIT_USAGE = 64;

/**
 * @typedef {{ argument: string }} CliOptions
 */

/**
 * Parses and validates CLI arguments at the boundary.
 * @param {readonly string[]} cliArguments arguments after the script path
 * @returns {CliOptions | null} null when usage is invalid
 */
function parseArguments(cliArguments) {
  const argument = cliArguments[0]?.trim();
  return argument ? { argument } : null;
}

/**
 * TODO: the executable's single responsibility.
 * @param {CliOptions} options
 * @returns {string}
 */
function run(options) {
  return `received ${options.argument}`;
}

const options = parseArguments(process.argv.slice(2));
if (!options) {
  process.stderr.write('usage: <tool-name> <argument>\n');
  process.exit(EXIT_USAGE);
}
process.stdout.write(`${run(options)}\n`);
