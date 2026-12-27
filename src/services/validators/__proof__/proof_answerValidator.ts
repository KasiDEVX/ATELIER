import { learningPaths, type Quest } from '../../../data/learningPath'
import { validateAnswers, validateObjectiveAnswer } from '../answerValidator'

const quest: Quest = {
  id: 'test-answers', title: 'Test answers', description: 'Test',
  difficulty: 'Novice', xpReward: 10, estimatedTime: '3 min',
  objectives: [
    { id: 'choice', description: 'Choose', answer: { kind: 'choice', expected: 'B', choices: ['A', 'B'], explanation: 'B is correct.' } },
    { id: 'text', description: 'Output', answer: { kind: 'text', expected: 'Hi\nWorld\n', explanation: 'Two lines.' } },
    { id: 'number', description: 'Number', answer: { kind: 'number', expected: '12.50', explanation: 'Twelve and a half.' } },
  ],
}
const correct = { choice: 'B', text: 'Hi\r\nWorld', number: '+012.500' }
function assert(condition: boolean, label: string) {
  if (!condition) throw new Error(label)
}
function passes(value: Record<string, string>) {
  return validateAnswers(quest, value).overallVerdict === 'pass'
}
assert(passes(correct), 'correct answers')
assert(passes(correct), 'repeated grading remains deterministic')
assert(!passes({ ...correct, choice: 'b' }), 'choice is exact')
assert(!passes({ ...correct, choice: ' B' }), 'choice not trimmed')
assert(!passes({ ...correct, text: 'hi\nWorld' }), 'text is case sensitive')
assert(!passes({ ...correct, text: 'Hi  \nWorld' }), 'text internal whitespace is exact')
assert(!passes({ ...correct, text: 'Hi\nWorld\n\n' }), 'only one trailing newline tolerated')
assert(!passes({ ...correct, number: '12.500000000000001' }), 'decimal comparison does not round')
assert(!passes({ ...correct, number: '1.25e1' }), 'exponent rejected')
assert(!passes({ choice: 'B', text: 'Hi\nWorld' }), 'missing ID fails')
assert(!passes({ ...correct, extra: 'x' }), 'extra ID fails')
assert(!passes({}), 'all missing fails')
assert(!passes(null as unknown as Record<string, string>), 'null fails')
assert(!passes([] as unknown as Record<string, string>), 'array fails')
assert(!passes({ ...correct, number: 12.5 } as unknown as Record<string, string>), 'nonstring fails')
assert(!passes(Object.create(correct) as Record<string, string>), 'inherited keys fail')
assert(validateAnswers({ ...quest, objectives: [] }, {}).overallVerdict === 'fail', 'empty quest fails')
assert(validateAnswers(quest, correct, 4).attemptNumber === 4, 'attempt metadata preserved')
const failure = validateAnswers(quest, { ...correct, choice: 'A' })
assert(!JSON.stringify(failure.objectiveResults[0]).includes('B is correct.'), 'wrong answer does not expose explanation')
assert(JSON.stringify(validateAnswers(quest, correct).objectiveResults[0]).includes('B is correct.'), 'correct answer explains reasoning')
console.log('Answer validation proof passed')


const singleChoice = quest.objectives[0]
const right = validateObjectiveAnswer(singleChoice, 'B')
const wrong = validateObjectiveAnswer(singleChoice, 'A')
assert(right.passed === true && right.verdict === 'pass', 'single correct')
assert(wrong.passed === false && wrong.verdict === 'fail' && wrong.score === 0, 'single wrong')
assert(JSON.stringify(right).includes('B is correct.'), 'single correct explanation')
assert(!JSON.stringify(wrong).includes('B is correct.'), 'single wrong does not reveal explanation')
assert(validateObjectiveAnswer(singleChoice, 'A').passed === false, 'single fresh grading not stale')
assert(validateObjectiveAnswer(singleChoice, null as unknown as string).passed === false, 'single malformed input fails')
assert(validateObjectiveAnswer(quest.objectives[1], 'Hi\r\nWorld').passed === true, 'single text CRLF')
assert(validateObjectiveAnswer(quest.objectives[1], 'Hi\nWorld\n\n').passed === false, 'single text extra newline fails')
assert(validateObjectiveAnswer(quest.objectives[2], '+012.500').passed === true, 'single decimal canonical')
assert(validateObjectiveAnswer(quest.objectives[2], '12.500000000000001').passed === false, 'single decimal precision')
assert(!passes({ ...correct, [Symbol('extra')]: 'x' }), 'symbol extra key fails')
assert(!passes(Object.defineProperty({ ...correct }, 'extra', { value: 'x' })), 'non enumerable extra key fails')
assert(!passes(Object.defineProperty({ ...correct }, 'choice', { get() { throw Error('getter must not run') } })), 'accessor rejected without evaluation')
assert(!passes(Object.defineProperty({ ...correct }, 'choice', { enumerable: false })), 'hidden answer key rejected')
assert(passes(Object.assign(Object.create(null), correct)), 'null prototype valid data accepted')
assert(validateAnswers(quest, { ...correct, choice: 'A' }).overallVerdict === 'fail', 'mixed record cannot complete')
assert(validateAnswers(quest, { choice: 'B', extra: 'x' }).objectiveResults.every(o => o.passed === false), 'invalid shape cannot pass any objective')
console.log('Single objective and strict key proofs passed')


const quizPaths = ['c', 'cpp', 'aptitude'] as const
let dataChecks = 0
let questionCount = 0
const dataAssert = (condition: boolean, label: string) => { dataChecks++; assert(condition, label) }
const catalogIds = new Set<string>()
for (const path of quizPaths) {
  const quests = learningPaths[path].flatMap(section => section.quests)
  dataAssert(quests.length >= 5, path + ': at least five quests')
  for (const item of quests) {
    dataAssert(!catalogIds.has(item.id), item.id + ': unique quest ID')
    catalogIds.add(item.id)
    const expected = Object.fromEntries(item.objectives.map(objective => [objective.id, objective.answer?.expected ?? '']))
    dataAssert(validateAnswers(item, expected).overallVerdict === 'pass', item.id + ': complete expected answer record')
    dataAssert(validateAnswers(item, { ...expected, extra: 'x' }).overallVerdict === 'fail', item.id + ': extra key')
    dataAssert(validateAnswers(item, {}).overallVerdict === 'fail', item.id + ': empty')
    for (const objective of item.objectives) {
      questionCount++
      const answer = objective.answer
      dataAssert(!!answer, objective.id + ': has answer definition')
      if (!answer) continue
      const correctFeedback = validateObjectiveAnswer(objective, answer.expected)
      dataAssert(correctFeedback.passed === true, objective.id + ': single exact correct')
      dataAssert(correctFeedback.evidence?.some(e => e.kind === 'rule' && e.snippet === answer.explanation) === true, objective.id + ': correct explanation')
      const missing = { ...expected }
      delete missing[objective.id]
      dataAssert(validateAnswers(item, missing).overallVerdict === 'fail', objective.id + ': missing key')
      if (path === 'aptitude') {
        dataAssert(answer.kind === 'choice', objective.id + ': aptitude choice format')
        const options = answer.choices ?? []
        dataAssert(options.length === 4 && new Set(options).size === 4 && options.every(option => option.trim().length > 0), objective.id + ': four unique nonempty options')
        dataAssert(options.filter(option => option === answer.expected).length === 1, objective.id + ': exactly one answer among options')
        for (const option of options.filter(option => option !== answer.expected)) {
          const result = validateObjectiveAnswer(objective, option)
          dataAssert(result.passed === false && result.score === 0, objective.id + ': wrong option fails single')
          dataAssert(!result.evidence?.some(e => e.kind === 'rule' && e.snippet === answer.explanation), objective.id + ': no explanation for wrong option')
          dataAssert(validateAnswers(item, { ...expected, [objective.id]: option }).overallVerdict === 'fail', objective.id + ': wrong in record')
        }
      } else {
        dataAssert(validateObjectiveAnswer(objective, answer.expected + '#').passed === false, objective.id + ': wrong output fails single')
        dataAssert(validateAnswers(item, { ...expected, [objective.id]: answer.expected + '#' }).overallVerdict === 'fail', objective.id + ': wrong in record')
      }
    }
  }
  console.log(path + ': ' + quests.length + ' quests')
}
console.log('Catalog proof passed: ' + questionCount + ' questions, ' + dataChecks + ' assertions')
