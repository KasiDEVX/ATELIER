// ─────────────────────────────────────────────────────────────────────────────
// Atelier Quest Validation — Service Architecture
// ─────────────────────────────────────────────────────────────────────────────
// Contracts only. No evaluation logic is implemented here.
//
// This file defines:
//   1. ValidatorStrategy — the interface every validator must implement
//   2. ValidationService — the orchestrator that routes objectives to strategies
//   3. Stub implementations that satisfy the type system without doing real work
//
// Future implementation files will live in:
//   src/services/validators/manualValidator.ts
//   src/services/validators/ruleBasedValidator.ts
//   src/services/validators/aiReviewValidator.ts
//   src/services/validators/hybridValidator.ts
// ─────────────────────────────────────────────────────────────────────────────

import type {
  ValidationType,
  ValidationVerdict,
  ValidationContext,
  ObjectiveValidationResult,
  QuestValidationResult,
  QuestValidationStatus,
  ObjectiveValidationConfig,
  ValidatedObjective,
} from '../types/validation';


// ── ValidatorStrategy Interface ──────────────────────────────────────────────

/**
 * A pluggable validator that knows how to evaluate one type of objective.
 *
 * Implementors must:
 *   - Declare their `type` discriminator
 *   - Return an `ObjectiveValidationResult` from `validate()`
 *   - Never mutate user progress or grant XP (pure evaluation only)
 */
export interface ValidatorStrategy {
  /** Which validation type this strategy handles */
  readonly type: ValidationType;

  /**
   * Evaluate a single objective against a submission.
   *
   * @param objective  - The objective definition (with validation config)
   * @param config     - The objective's validation configuration
   * @param context    - Contextual data (quest ID, submission URL, attempt #)
   * @returns A result with verdict, evidence, and optional feedback
   */
  validate(
    objective: ValidatedObjective,
    config: ObjectiveValidationConfig,
    context: ValidationContext
  ): Promise<ObjectiveValidationResult>;
}


// ── ValidationService Interface ──────────────────────────────────────────────

/**
 * The orchestrator service that coordinates validation across all objectives
 * in a quest submission. Routes each objective to the appropriate validator
 * strategy based on its config.
 */
export interface IValidationService {
  /**
   * Run validation for all objectives in a quest.
   * Returns an aggregate result with per-objective details.
   */
  validateQuest(
    questId: string,
    objectives: ValidatedObjective[],
    context: ValidationContext
  ): Promise<QuestValidationResult>;

  /**
   * Run validation for a single objective.
   * Resolves the appropriate strategy from the objective's config.
   */
  validateObjective(
    objective: ValidatedObjective,
    context: ValidationContext
  ): Promise<ObjectiveValidationResult>;

  /**
   * Register a custom validator strategy.
   * Overwrites any existing strategy for the same type.
   */
  registerValidator(validator: ValidatorStrategy): void;

  /**
   * Check whether a quest's validation result permits completion.
   * A quest can be completed when all required objectives have passed.
   */
  canComplete(result: QuestValidationResult): boolean;

  /**
   * Get the registered validator for a given type, or null if none.
   */
  getValidator(type: ValidationType): ValidatorStrategy | null;
}


// ── Stub Validators ──────────────────────────────────────────────────────────
// These satisfy the type contracts without performing real evaluation.
// Replace with real implementations when validation logic is built.

/** Manual validator stub — always returns 'needs-review' */
export const manualValidatorStub: ValidatorStrategy = {
  type: 'manual',
  async validate(objective, _config, _context): Promise<ObjectiveValidationResult> {
    return {
      objectiveId: objective.id,
      verdict: 'needs-review',
      validationType: 'manual',
      reviewerNotes: undefined,
      evidence: [],
      validatedAt: new Date().toISOString(),
    };
  },
};

/** Rule-based validator stub — always returns 'pending' */
export const ruleBasedValidatorStub: ValidatorStrategy = {
  type: 'rule-based',
  async validate(objective, _config, _context): Promise<ObjectiveValidationResult> {
    return {
      objectiveId: objective.id,
      verdict: 'pending',
      validationType: 'rule-based',
      ruleResults: {},
      evidence: [],
      validatedAt: new Date().toISOString(),
    };
  },
};

/** AI review validator stub — always returns 'pending' */
export const aiReviewValidatorStub: ValidatorStrategy = {
  type: 'ai-review',
  async validate(objective, _config, _context): Promise<ObjectiveValidationResult> {
    return {
      objectiveId: objective.id,
      verdict: 'pending',
      validationType: 'ai-review',
      aiConfidence: undefined,
      aiFeedback: undefined,
      evidence: [],
      validatedAt: new Date().toISOString(),
    };
  },
};

/** Hybrid validator stub — always returns 'pending' */
export const hybridValidatorStub: ValidatorStrategy = {
  type: 'hybrid',
  async validate(objective, _config, _context): Promise<ObjectiveValidationResult> {
    return {
      objectiveId: objective.id,
      verdict: 'pending',
      validationType: 'hybrid',
      ruleResults: {},
      aiConfidence: undefined,
      aiFeedback: undefined,
      evidence: [],
      validatedAt: new Date().toISOString(),
    };
  },
};


import { ruleBasedValidator } from './validators/ruleBasedValidator';

// ── ValidationService Implementation ─────────────────────────────────────────

/**
 * Default implementation of IValidationService.
 * Routes objectives to registered validator strategies.
 * Ships with stub validators — swap in real ones as they are built.
 */
export class ValidationService implements IValidationService {
  private validators: Map<ValidationType, ValidatorStrategy> = new Map();

  constructor() {
    // Register validators
    this.registerValidator(manualValidatorStub);
    this.registerValidator(ruleBasedValidator);
    this.registerValidator(aiReviewValidatorStub);
    this.registerValidator(hybridValidatorStub);
  }

  registerValidator(validator: ValidatorStrategy): void {
    this.validators.set(validator.type, validator);
  }

  getValidator(type: ValidationType): ValidatorStrategy | null {
    return this.validators.get(type) || null;
  }

  async validateObjective(
    objective: ValidatedObjective,
    context: ValidationContext
  ): Promise<ObjectiveValidationResult> {
    const config = objective.validation || { type: 'manual' as const };
    const validator = this.getValidator(config.type);

    if (!validator) {
      // No validator registered for this type — return pending
      return {
        objectiveId: objective.id,
        verdict: 'pending',
        validationType: config.type,
        validatedAt: new Date().toISOString(),
      };
    }

    return validator.validate(objective, config, context);
  }

  async validateQuest(
    questId: string,
    objectives: ValidatedObjective[],
    context: ValidationContext
  ): Promise<QuestValidationResult> {
    // Validate all objectives concurrently
    const objectiveResults = await Promise.all(
      objectives.map(obj => this.validateObjective(obj, context))
    );

    // Derive aggregate status
    const status = deriveQuestStatus(objectiveResults);
    const overallVerdict = deriveOverallVerdict(objectiveResults);

    return {
      questId,
      status,
      objectiveResults,
      overallVerdict,
      validatedAt: new Date().toISOString(),
      attemptNumber: context.attemptNumber,
    };
  }

  canComplete(result: QuestValidationResult): boolean {
    return result.overallVerdict === 'pass';
  }
}


// ── Status Derivation Helpers ────────────────────────────────────────────────

/**
 * Derive the aggregate quest validation status from per-objective results.
 */
function deriveQuestStatus(results: ObjectiveValidationResult[]): QuestValidationStatus {
  if (results.length === 0) return 'pending';

  const verdicts = results.map(r => r.verdict);

  if (verdicts.every(v => v === 'pending')) return 'pending';
  if (verdicts.every(v => v === 'pass')) return 'passed';
  if (verdicts.some(v => v === 'fail')) return 'failed';
  if (verdicts.some(v => v === 'needs-review')) return 'in-review';
  if (verdicts.some(v => v === 'pass') && verdicts.some(v => v === 'pending')) return 'partial';

  return 'pending';
}

/**
 * Derive the overall verdict from per-objective results.
 * Pass only when ALL objectives pass. Fail if any fail.
 * needs-review if any need review and none failed.
 */
function deriveOverallVerdict(results: ObjectiveValidationResult[]): ValidationVerdict {
  if (results.length === 0) return 'pending';

  const verdicts = results.map(r => r.verdict);

  if (verdicts.some(v => v === 'fail')) return 'fail';
  if (verdicts.every(v => v === 'pass')) return 'pass';
  if (verdicts.some(v => v === 'needs-review')) return 'needs-review';

  return 'pending';
}


// ── Singleton Export ─────────────────────────────────────────────────────────

/** Pre-configured service instance with stub validators */
export const validationService = new ValidationService();

export default validationService;
