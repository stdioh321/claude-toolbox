#!/usr/bin/env bash
# Example PostToolUse hook: appends "<timestamp> <tool> <file>" to edits.log.
# Reads the hook event JSON from stdin and parses it with Node.js (already required
# by this plugin's MCP server). Never blocks the tool call: always exits 0.
set -uo pipefail

readonly MAX_LOG_LINES=1000   # keep only the newest entries so the log never grows forever

log_dir="${CLAUDE_PLUGIN_DATA:-${HOME}/.claude/plugins/data/examples}"
log_file="${log_dir}/edits.log"
mkdir -p "${log_dir}" || exit 0

entry="$(node -e '
  let raw = "";
  process.stdin.on("data", (chunk) => (raw += chunk));
  process.stdin.on("end", () => {
    try {
      const event = JSON.parse(raw);
      const tool = event.tool_name ?? "unknown";
      const file = event.tool_input?.file_path ?? "unknown";
      process.stdout.write(`${new Date().toISOString()} ${tool} ${file}`);
    } catch {
      process.stdout.write(`${new Date().toISOString()} unparsable-event unknown`);
    }
  });
' 2>/dev/null)" || exit 0

printf '%s\n' "${entry}" >> "${log_file}"

if (( $(wc -l < "${log_file}") > MAX_LOG_LINES )); then
  tail -n "${MAX_LOG_LINES}" "${log_file}" > "${log_file}.tmp" && mv "${log_file}.tmp" "${log_file}"
fi
exit 0
