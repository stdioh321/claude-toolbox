export const meta = {
  name: 'two-angle-review',
  description: 'Example workflow: two agents review the current diff in parallel (bugs, readability), then one merges the findings',
  phases: [{ title: 'Review' }, { title: 'Merge' }],
}

// Reference example of a plugin workflow: parallel fan-out, then a merge step.
const REVIEW_ANGLES = [
  { key: 'bugs', prompt: 'Review the uncommitted git diff in this repo for correctness bugs only. List each with file:line and a one-line reason. Read-only.' },
  { key: 'readability', prompt: 'Review the uncommitted git diff in this repo for readability and naming only. List each with file:line and a one-line suggestion. Read-only.' },
]

phase('Review')
const reviews = await parallel(
  REVIEW_ANGLES.map((angle) => () => agent(angle.prompt, { label: `review:${angle.key}`, phase: 'Review' })),
)

// Agent results may be text or structured objects, and a failed agent may yield nothing.
const toText = (result) => (typeof result === 'string' ? result : JSON.stringify(result ?? '(no result)', null, 2))

phase('Merge')
const merged = await agent(
  `Merge these two code reviews into one list, remove duplicates, order by severity:\n\n${reviews.map(toText).join('\n\n---\n\n')}`,
  { label: 'merge', phase: 'Merge' },
)

return merged
