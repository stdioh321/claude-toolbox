export const meta = {
  name: '<workflow-name>',
  description: '<One line shown in the permission dialog>',
  phases: [{ title: '<Phase 1>' }, { title: '<Phase 2>' }],
}

// Workflow scripts must be plain JavaScript (type annotations don't parse). Typing is
// enforced at runtime: EVERY agent() call passes a JSON Schema and returns a validated
// object, and null results (skipped or failed agents) are filtered out.

/**
 * @typedef {{ id: string, summary: string }} Item
 * @typedef {{ items: Item[] }} ItemsResult
 */

/** JSON Schema matching ItemsResult. */
const ITEMS_RESULT_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: { id: { type: 'string' }, summary: { type: 'string' } },
        required: ['id', 'summary'],
        additionalProperties: false,
      },
    },
  },
  required: ['items'],
  additionalProperties: false,
}

/** TODO: one entry per parallel worker. */
const WORKERS = [{ key: '<worker>', prompt: '<What this worker does. Read-only.>' }]

phase('<Phase 1>')
/** @type {(ItemsResult | null)[]} */
const results = await parallel(
  WORKERS.map((worker) => () => agent(worker.prompt, { label: worker.key, phase: '<Phase 1>', schema: ITEMS_RESULT_SCHEMA })),
)
/** @type {Item[]} */
const items = results.filter(Boolean).flatMap((result) => result.items)
if (items.length === 0) return { items: [] }

phase('<Phase 2>')
/** @type {ItemsResult | null} */
const merged = await agent(`<Merge instructions>\n\n${JSON.stringify(items, null, 2)}`, {
  label: 'merge',
  phase: '<Phase 2>',
  schema: ITEMS_RESULT_SCHEMA,
})
return merged ?? { items }
