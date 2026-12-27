import { build } from 'esbuild'
import { strict as assert } from 'node:assert'
import { test } from 'node:test'

const bundle = await build({
  stdin: { contents: `
    export { validationService } from './src/services/validationService'
    export { getQuestById } from './src/data/learningPath'
  `, resolveDir: process.cwd() },
  bundle: true, platform: 'node', format: 'esm', write: false,
})
const { validationService, getQuestById } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64')
)
const quest = getQuestById('html-01')
const check = html => validationService.validateQuest(quest.id, quest.objectives, {
  questId: quest.id, category: 'HTML', submissionUrl: 'code-submission',
  attemptNumber: 1, sourceContent: { 'index.html': html }
})

const original = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Observing bees</title>
  </head>
  <body>
    <h1>Early spring</h1>
    <p>The first mason bee visited our balcony today.</p>
    <img src="spring.png" alt="A blue bee resting on cherry blossoms">
  </body>
</html>`

test('required HTML boilerplate and common metadata allow original work', async () => {
  const result = await check(original)
  assert.equal(result.overallVerdict, 'pass')
  assert.deepEqual(result.objectiveResults.map(r => r.verdict), ['pass','pass','pass'])
})

test('missing or invalid document structure and content remain actionable', async () => {
  for (const [invalid, rule] of [
    [original.replace('<!DOCTYPE html>', '<!DOCTYPE svg>'), 'html-valid-doctype'],
    ['Oops' + original, 'html-valid-doctype'],
    [original.replace('<html lang="en">', '<!-- <html> -->'), 'html-has-html-head-body'],
    [original.replace('</head>', ''), 'html-head-and-body-order'],
    [original.replace('<title>Observing bees</title>', '<!-- <title>Example</title> -->'), 'contains-title-tag'],
    [original.replace(' alt="A blue bee resting on cherry blossoms"', ''), 'contains-img-with-alt']
  ]) {
    const result = await check(invalid)
    assert.equal(result.overallVerdict, 'fail', rule)
    const evidence = result.objectiveResults.flatMap(r => r.evidence).find(e => e.ruleId === rule)
    assert.equal(evidence?.passed, false, rule)
    assert.doesNotMatch(evidence.snippet, /no evaluator|not found in registry/)
  }
})

test('copied hints are still detected, including the literal starter skeleton', async () => {
  for (const [index, obj] of quest.objectives.entries()) {
    const result = await check(obj.hint.code)
    assert.equal(result.objectiveResults[index].ruleResults['anti-copy-paste-layer-1'], false)
  }
})
