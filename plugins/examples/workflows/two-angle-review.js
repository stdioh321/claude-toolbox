export const meta = {
  name: 'two-angle-review',
  description: 'Example workflow: two agents review the current diff in parallel (bugs, readability), then one merges the findings',
  phases: [{ title: 'Review' }, { title: 'Merge' }],
}

// Reference example of a plugin workflow: parallel fan-out, then a merge step.
// Workflow scripts must be plain JavaScript (type annotations don't parse), so typing is
// enforced at runtime: every agent() call passes a JSON Schema and gets a validated object.

/**
 * @typedef {{ file: string, line: number, severity: 'high' | 'medium' | 'low', message: string }} Finding
 * @typedef {{ findings: Finding[] }} FindingsResult
 */

/** JSON Schema for one finding; shared by the review and merge stages. */
const FINDING_SCHEMA = {
  type: 'object',
  properties: {
    file: { type: 'string', description: 'Repo-relative path' },
    line: { type: 'integer', minimum: 1 },
    severity: { type: 'string', enum: ['high', 'medium', 'low'] },
    message: { type: 'string', description: 'One-line reason or suggestion' },
  },
  required: ['file', 'line', 'severity', 'message'],
  additionalProperties: false,
}

/** JSON Schema every agent in this workflow must return (FindingsResult). */
const FINDINGS_RESULT_SCHEMA = {
  type: 'object',
  properties: { findings: { type: 'array', items: FINDING_SCHEMA } },
  required: ['findings'],
  additionalProperties: false,
}

/** One reviewer per angle; each runs as a parallel agent. */
const REVIEW_ANGLES = [
  { key: 'bugs', prompt: 'Review the uncommitted git diff in this repo for correctness bugs only. Read-only.' },
  { key: 'readability', prompt: 'Review the uncommitted git diff in this repo for readability and naming only. Read-only.' },
]

phase('Review')
/** @type {(FindingsResult | null)[]} */
const reviews = await parallel(
  REVIEW_ANGLES.map((angle) => () =>
    agent(angle.prompt, { label: `review:${angle.key}`, phase: 'Review', schema: FINDINGS_RESULT_SCHEMA }),
  ),
)
/** @type {Finding[]} */
const allFindings = reviews.filter(Boolean).flatMap((review) => review.findings)
const droppedReviewers = reviews.length - reviews.filter(Boolean).length
if (droppedReviewers > 0) log(`${droppedReviewers} reviewer(s) returned no result; merging the rest`)

if (allFindings.length === 0) {
  log('No findings: skipping the merge step')
  return { findings: [] }
}

phase('Merge')
/** @type {FindingsResult | null} */
const merged = await agent(
  `Merge these code review findings into one list: remove duplicates (same file, line and issue), order by severity (high first).\n\n${JSON.stringify(allFindings, null, 2)}`,
  { label: 'merge', phase: 'Merge', schema: FINDINGS_RESULT_SCHEMA },
)

return merged ?? { findings: allFindings }
