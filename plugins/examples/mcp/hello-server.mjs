#!/usr/bin/env node
// Example MCP server (stdio, JSON-RPC 2.0, newline-delimited), zero dependencies.
// Exposes one tool, "greet", to show how a plugin ships an MCP server via .mcp.json.
import { createInterface } from 'node:readline';

/** MCP protocol version this server speaks. */
const MCP_PROTOCOL_VERSION = '2025-06-18';
/** Server identity reported in the initialize handshake. */
const SERVER_INFO = { name: 'examples-hello', version: '0.1.0' };
/** JSON-RPC error codes (JSON-RPC 2.0 spec). */
const JSON_RPC_ERRORS = {
  /** The requested method does not exist. */
  METHOD_NOT_FOUND: -32601,
  /** The method exists but its params are invalid (e.g. unknown tool name). */
  INVALID_PARAMS: -32602,
  /** Unexpected failure inside a handler. */
  INTERNAL_ERROR: -32603,
};
/** Fallback name when the user config "greeting_name" is empty. */
const DEFAULT_GREETING_NAME = 'there';

const GREET_TOOL = {
  name: 'greet',
  description: 'Return a greeting. Example tool of the examples plugin MCP server.',
  inputSchema: {
    type: 'object',
    properties: { name: { type: 'string', description: 'Who to greet. Defaults to the configured greeting name.' } },
  },
};

const send = (message) => process.stdout.write(`${JSON.stringify(message)}\n`);
const reply = (id, result) => send({ jsonrpc: '2.0', id, result });
const fail = (id, code, message) => send({ jsonrpc: '2.0', id, error: { code, message } });

/** Error thrown by handlers to return a specific JSON-RPC error code. */
class JsonRpcError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

/** Matches an unexpanded "${user_config.*}" placeholder, in case the config value was never set. */
const UNEXPANDED_PLACEHOLDER = /^\$\{.*\}$/;

const cleanName = (value) => {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return UNEXPANDED_PLACEHOLDER.test(trimmed) ? '' : trimmed;
};

const configuredName = () => cleanName(process.env.GREETING_NAME) || DEFAULT_GREETING_NAME;

const handlers = {
  initialize: () => ({ protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO }),
  'tools/list': () => ({ tools: [GREET_TOOL] }),
  'tools/call': (params) => {
    if (params?.name !== GREET_TOOL.name) {
      throw new JsonRpcError(JSON_RPC_ERRORS.INVALID_PARAMS, `Unknown tool: ${params?.name}`);
    }
    const name = cleanName(params.arguments?.name) || configuredName();
    return { content: [{ type: 'text', text: `Hello, ${name}! (from the examples plugin MCP server)` }] };
  },
  ping: () => ({}),
};

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  let request;
  try {
    request = JSON.parse(line);
  } catch (error) {
    process.stderr.write(`examples-hello: invalid JSON: ${error.message}\n`);
    return;
  }
  const isNotification = request.id === undefined;
  const handler = handlers[request.method];
  if (isNotification) return;
  if (!handler) {
    fail(request.id, JSON_RPC_ERRORS.METHOD_NOT_FOUND, `Method not found: ${request.method}`);
    return;
  }
  try {
    reply(request.id, handler(request.params));
  } catch (error) {
    // Never let one bad request crash the server: report it and keep serving.
    process.stderr.write(`examples-hello: ${request.method} failed: ${error.stack ?? error}\n`);
    const code = error instanceof JsonRpcError ? error.code : JSON_RPC_ERRORS.INTERNAL_ERROR;
    fail(request.id, code, error.message);
  }
});
