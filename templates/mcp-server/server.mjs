#!/usr/bin/env node
// @ts-check
// Template MCP server (stdio, JSON-RPC 2.0, newline-delimited), zero dependencies.
// Copy of the working examples plugin server: rename the tool, its schema and handler.
// Type-checked with `npm run typecheck` (JSDoc types, strict tsconfig).
import { createInterface } from 'node:readline';

/** MCP protocol version this server speaks. */
const MCP_PROTOCOL_VERSION = '2025-06-18';
/** Server identity reported in the initialize handshake. */
const SERVER_INFO = Object.freeze({ name: 'examples-hello', version: '0.3.0' });
/** Fallback name when the user config "greeting_name" is empty. */
const DEFAULT_GREETING_NAME = 'there';
/** Matches an unexpanded "${user_config.*}" placeholder, in case the config value was never set. */
const UNEXPANDED_PLACEHOLDER = /^\$\{.*\}$/;

/** JSON-RPC error codes (JSON-RPC 2.0 spec). */
const JSON_RPC_ERRORS = Object.freeze({
  /** The request is not a valid JSON-RPC request object. */
  INVALID_REQUEST: -32600,
  /** The requested method does not exist. */
  METHOD_NOT_FOUND: -32601,
  /** The method exists but its params are invalid (e.g. unknown tool name). */
  INVALID_PARAMS: -32602,
  /** Unexpected failure inside a handler. */
  INTERNAL_ERROR: -32603,
});

/**
 * @typedef {string | number} JsonRpcId
 * @typedef {{ jsonrpc: '2.0', id?: JsonRpcId, method: string, params?: unknown }} JsonRpcRequest
 * @typedef {{ type: 'text', text: string }} TextContent
 * @typedef {{ content: TextContent[] }} ToolCallResult
 * @typedef {{ protocolVersion: string, capabilities: { tools: Record<string, never> }, serverInfo: typeof SERVER_INFO }} InitializeResult
 * @typedef {{ tools: Array<typeof GREET_TOOL> }} ToolsListResult
 * @typedef {InitializeResult | ToolsListResult | ToolCallResult | Record<string, never>} HandlerResult
 * @typedef {(params: unknown) => HandlerResult} Handler
 */

const GREET_TOOL = Object.freeze({
  name: 'greet',
  description: 'Return a greeting. Example tool of the examples plugin MCP server.',
  inputSchema: {
    type: 'object',
    properties: { name: { type: 'string', description: 'Who to greet. Defaults to the configured greeting name.' } },
  },
});

/** Error thrown by handlers to return a specific JSON-RPC error code. */
class JsonRpcError extends Error {
  /**
   * @param {number} code JSON-RPC error code.
   * @param {string} message Human-readable message returned to the client.
   */
  constructor(code, message) {
    super(message);
    this.name = 'JsonRpcError';
    /** @readonly */
    this.code = code;
  }
}

/** Pure helpers: input narrowing and value normalization. */
const parsing = {
  /**
   * @param {unknown} value
   * @returns {value is Record<string, unknown>}
   */
  isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  },

  /**
   * Narrows a parsed JSON value to a JSON-RPC request.
   * @param {unknown} value
   * @returns {JsonRpcRequest | null}
   */
  toRequest(value) {
    if (!parsing.isRecord(value) || value['jsonrpc'] !== '2.0' || typeof value['method'] !== 'string') return null;
    const id = value['id'];
    const hasValidId = id === undefined || typeof id === 'string' || typeof id === 'number';
    if (!hasValidId) return null;
    /** @type {JsonRpcRequest} */
    const request = { jsonrpc: '2.0', method: value['method'], params: value['params'] };
    return id === undefined ? request : { ...request, id };
  },

  /**
   * Trims a name and discards non-strings and unexpanded placeholders.
   * @param {unknown} value
   * @returns {string}
   */
  cleanName(value) {
    if (typeof value !== 'string') return '';
    const trimmed = value.trim();
    return UNEXPANDED_PLACEHOLDER.test(trimmed) ? '' : trimmed;
  },

  /** @returns {string} */
  configuredName() {
    return parsing.cleanName(process.env['GREETING_NAME']) || DEFAULT_GREETING_NAME;
  },
};

/** Side effects: writing JSON-RPC messages to stdout and diagnostics to stderr. */
const transport = {
  /** @param {Record<string, unknown>} message */
  send(message) {
    process.stdout.write(`${JSON.stringify(message)}\n`);
  },
  /** @param {JsonRpcId} id @param {HandlerResult} result */
  reply(id, result) {
    transport.send({ jsonrpc: '2.0', id, result });
  },
  /** @param {JsonRpcId | null} id @param {number} code @param {string} message */
  fail(id, code, message) {
    transport.send({ jsonrpc: '2.0', id, error: { code, message } });
  },
  /** @param {string} message */
  logError(message) {
    process.stderr.write(`examples-hello: ${message}\n`);
  },
};

/** @type {Readonly<Record<string, Handler>>} */
const handlers = Object.freeze({
  initialize: () => ({ protocolVersion: MCP_PROTOCOL_VERSION, capabilities: { tools: {} }, serverInfo: SERVER_INFO }),
  'tools/list': () => ({ tools: [GREET_TOOL] }),
  'tools/call': (params) => {
    const toolName = parsing.isRecord(params) ? params['name'] : undefined;
    if (toolName !== GREET_TOOL.name) {
      throw new JsonRpcError(JSON_RPC_ERRORS.INVALID_PARAMS, `Unknown tool: ${String(toolName)}`);
    }
    const toolArguments = parsing.isRecord(params) && parsing.isRecord(params['arguments']) ? params['arguments'] : {};
    const name = parsing.cleanName(toolArguments['name']) || parsing.configuredName();
    return { content: [{ type: 'text', text: `Hello, ${name}! (from the examples plugin MCP server)` }] };
  },
  ping: () => ({}),
});

/**
 * Handles one input line: parse, dispatch, reply. Never throws.
 * @param {string} line
 * @returns {void}
 */
function handleLine(line) {
  if (!line.trim()) return;
  /** @type {unknown} */
  let parsed;
  try {
    parsed = JSON.parse(line);
  } catch (error) {
    transport.logError(`invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    return;
  }
  const request = parsing.toRequest(parsed);
  if (!request) {
    transport.fail(null, JSON_RPC_ERRORS.INVALID_REQUEST, 'Invalid JSON-RPC request');
    return;
  }
  if (request.id === undefined) return; // notifications get no reply
  const handler = handlers[request.method];
  if (!handler) {
    transport.fail(request.id, JSON_RPC_ERRORS.METHOD_NOT_FOUND, `Method not found: ${request.method}`);
    return;
  }
  try {
    transport.reply(request.id, handler(request.params));
  } catch (error) {
    // Never let one bad request crash the server: report it and keep serving.
    transport.logError(`${request.method} failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
    const code = error instanceof JsonRpcError ? error.code : JSON_RPC_ERRORS.INTERNAL_ERROR;
    transport.fail(request.id, code, error instanceof Error ? error.message : 'Internal error');
  }
}

createInterface({ input: process.stdin }).on('line', handleLine);
