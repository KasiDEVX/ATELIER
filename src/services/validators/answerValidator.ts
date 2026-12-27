import type { Quest } from '../../data/learningPath'
import { decodeAptitudeAnswer } from '../../data/aptitudeVariants'
import type { QuestValidationResult, ObjectiveValidationResult } from '../../types/validation'

/**
 * Deterministic practice grading. Browser-visible keys are not security evidence.
 * Never executes submitted code or awards XP. Keep an authoritative copy on the
 * server if this result is ever used for trusted ranking.
 */
const normalizeText = (value: string): string =>
  value.replace(/\r\n/g, '\n').replace(/\n$/, '')

// Exact decimal canonicalization; avoid Number coercion, rounding and exponent notation.
function normalizeNumber(value: string): string | null {
  const trimmed = value.trim()
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) return null
  const minus = trimmed.startsWith('-')
  const [whole = '', fraction = ''] = trimmed.replace(/^[+-]/, '').split('.')
  const integer = whole.replace(/^0+/, '') || '0'
  const decimals = fraction.replace(/0+$/, '')
  const magnitude = decimals ? integer + '.' + decimals : integer
  return minus && magnitude !== '0' ? '-' + magnitude : magnitude
}

function evaluateObjective(
  objective: Quest['objectives'][number],
  actual: unknown,
  validatedAt: string,
  malformed = false,
): ObjectiveValidationResult {
  const config = objective.answer
  let passed = false
  if (!malformed && config && typeof actual === 'string' && typeof config.expected === 'string' && actual.length <= 16384) {
    if (config.kind === 'choice') {
      const choices = config.choices
      passed = !!choices && choices.length >= 2 && new Set(choices).size === choices.length &&
        choices.includes(config.expected) && choices.includes(actual) && actual === config.expected
    } else if (config.kind === 'number') {
      const expected = normalizeNumber(config.expected)
      passed = expected !== null && expected === normalizeNumber(actual)
    } else if (config.kind === 'text') {
      passed = normalizeText(actual) === normalizeText(config.expected)
    }
  }
  const message = malformed
    ? 'Submit exactly one answer for every objective.'
    : passed ? config!.explanation : 'Incorrect answer. Review the objective and try again.'
  return {
    objectiveId: objective.id,
    verdict: passed ? 'pass' : 'fail',
    validationType: 'rule-based',
    passed,
    score: passed ? 100 : 0,
    ruleResults: { 'exact-answer': passed },
    evidence: [{ kind: 'rule', collectedAt: validatedAt, ruleId: 'exact-answer', passed, snippet: message }],
    validatedAt,
  }
}

/** Grade one response for immediate feedback. Does not complete the quest or award XP. */
export function validateObjectiveAnswer(
  objective: Quest['objectives'][number],
  answer: string,
): ObjectiveValidationResult {
  return evaluateObjective(objective, answer, new Date().toISOString())
}

export function validateAnswers(quest: Quest, answers: Record<string, string>, attemptNumber = 1): QuestValidationResult {
  const validatedAt = new Date().toISOString()
  const ids = quest.objectives.map(objective => objective.id)
  const validShape = !!answers && typeof answers === 'object' && !Array.isArray(answers) &&
    (Object.getPrototypeOf(answers) === Object.prototype || Object.getPrototypeOf(answers) === null) &&
    ids.length > 0 && new Set(ids).size === ids.length &&
    Reflect.ownKeys(answers).length === ids.length &&
    ids.every(id => {
      const property = Object.getOwnPropertyDescriptor(answers, id)
      return !!property && property.enumerable && 'value' in property && typeof property.value === 'string'
    })
  const objectiveResults = quest.objectives.map(objective => {
    const actual = validShape ? answers[objective.id] : undefined
    if (!validShape) return evaluateObjective(objective, actual, validatedAt, true)
    // Reconstruct from our local template registry, not client-supplied keys.
    const decoded = decodeAptitudeAnswer(objective, actual)
    const result = evaluateObjective(decoded.objective, decoded.choice, validatedAt, decoded.malformed)
    return decoded.variant ? { ...result, answerVariant: decoded.variant } : result
  })
  const passed = validShape && objectiveResults.every(result => result.passed === true)
  return {
    questId: quest.id,
    status: passed ? 'passed' : 'failed',
    objectiveResults,
    overallVerdict: passed ? 'pass' : 'fail',
    validatedAt,
    attemptNumber: Number.isInteger(attemptNumber) && attemptNumber > 0 ? attemptNumber : 1,
  }
}
