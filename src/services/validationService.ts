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
import { getQuestById } from '../data/learningPath';
import { getProfileById } from '../config/validationProfiles';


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
// ── Anti-Copy-Paste & Placeholder Helpers ────────────────────────────────────

const PLACEHOLDERS = [
  'hero-lg.webp',
  'hero-md.webp',
  'hero-sm.webp',
  'hero-sm.jpg',
  'thumbnail.jpg',
  'video.webm',
  'video.mp4',
  'captions.vtt',
  'podcast.ogg',
  'podcast.mp3',
];

function normalizeCode(code: string): string {
  return code
    .toLowerCase()
    .replace(/<!--[\s\S]*?-->/g, '') // Remove HTML comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove CSS/JS multiline comments
    .replace(/\/\/.*/g, '') // Remove JS single line comments
    .replace(/\s+/g, '') // Remove all whitespace
    .replace(/["`]/g, "'") // Normalize quotes
    .replace(/\/>/g, '>'); // Normalize self-closing tags
}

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
    let config = objective.validation;

    // Look up quest data once — used for both profile resolution and copy-paste guard
    const quest = getQuestById(context.questId);

    // Resolve profile validation if not defined inline
    if (!config) {
      if (quest && quest.validationProfile) {
        const profile = getProfileById(quest.validationProfile);
        if (profile) {
          const index = quest.objectives.findIndex(o => o.id === objective.id);
          if (index !== -1 && profile.objectives[index]) {
            config = profile.objectives[index];
          }
        }
      }
    }

    config = config || { type: 'manual' as const };

    // ── Anti-Copy-Paste Guard ─────────────────────────────────────────────────
    // Look up the hint code from the quest data in learningPath (not from the
    // ValidatedObjective, which never carries hint data).
    const questObjective = quest?.objectives.find(o => o.id === objective.id);
    const hintCode = questObjective?.hint?.code;

    const warnings: string[] = [];

    if (hintCode && typeof hintCode === 'string' && hintCode.trim().length >= 10) {
      const combinedSource = Object.values(context.sourceContent || {}).join('\n');
      const normalizedSource = normalizeCode(combinedSource);
      
      const cleanHint = hintCode.replace(/\.\.\./g, '');
      const normalizedHint = normalizeCode(cleanHint);

      // ── Layer 1: Exact Copy Detection ───────────────────────────────────────
      if (normalizedSource.includes(normalizedHint) || normalizedSource.includes(normalizeCode(hintCode))) {
        return {
          objectiveId: objective.id,
          verdict: 'fail',
          validationType: config.type,
          ruleResults: { 'anti-copy-paste-layer-1': false },
          passed: false,
          score: 0,
          evidence: [
            {
              kind: 'rule',
              collectedAt: new Date().toISOString(),
              ruleId: 'anti-copy-paste-layer-1',
              passed: false,
              snippet: 'This submission matches the provided learning example. Examples are intended as references, not complete solutions.',
            },
          ],
          validatedAt: new Date().toISOString(),
        };
      }

      // ── Layer 2: Structural Similarity Detection ────────────────────────────
      // The opening document shell and standard viewport metadata are required
      // boilerplate. Keep exact-copy and example-value checks for these hints,
      // but do not infer copying from the structure of these two objectives.
      const boilerplate = quest?.validationProfile === 'htmlDocumentChallenge' &&
        (objective.id === 'html-01-o1' || objective.id === 'html-01-o2');
      if (!boilerplate && normalizedHint.length >= 10) {
        const n = 5;
        const hintGrams = new Set<string>();
        for (let i = 0; i <= normalizedHint.length - n; i++) {
          hintGrams.add(normalizedHint.substring(i, i + n));
        }
        
        if (hintGrams.size > 0) {
          let matchCount = 0;
          for (const gram of hintGrams) {
            if (normalizedSource.includes(gram)) matchCount++;
          }
          const similarity = matchCount / hintGrams.size;
          
          if (similarity > 0.85) {
            return {
              objectiveId: objective.id,
              verdict: 'fail',
              validationType: config.type,
              ruleResults: { 'anti-copy-paste-layer-2': false },
              passed: false,
              score: 0,
              evidence: [
                {
                  kind: 'rule',
                  collectedAt: new Date().toISOString(),
                  ruleId: 'anti-copy-paste-layer-2',
                  passed: false,
                  snippet: 'Your implementation is too similar to the provided example. Build your own version.',
                },
              ],
              validatedAt: new Date().toISOString(),
            };
          } else if (similarity >= 0.70) {
            warnings.push('Your implementation is too similar to the provided example. Build your own version.');
          }
        }
      }

      // ── Layer 3: Example Literal Detection ──────────────────────────────────
      const quoteRegex = /["']([^"']{4,})["']/g;
      let match;
      let literalCount = 0;
      let matchedLiterals = 0;
      
      const ignoredLiterals = new Set([
        'utf-8', 'viewport', 'image/webp', 'text/css', 'application/javascript'
      ]);

      while ((match = quoteRegex.exec(hintCode)) !== null) {
         const literal = match[1].trim().toLowerCase();
         if (ignoredLiterals.has(literal)) continue;
         
         literalCount++;
         if (combinedSource.toLowerCase().includes(literal)) {
           matchedLiterals++;
         }
      }
      
      if (literalCount >= 2 && (matchedLiterals / literalCount) > 0.8) {
        return {
          objectiveId: objective.id,
          verdict: 'fail',
          validationType: config.type,
          ruleResults: { 'anti-copy-paste-layer-3': false },
          passed: false,
          score: 0,
          evidence: [
            {
              kind: 'rule',
              collectedAt: new Date().toISOString(),
              ruleId: 'anti-copy-paste-layer-3',
              passed: false,
              snippet: 'Your submission copies too many example values. Replace them with your own content.',
            },
          ],
          validatedAt: new Date().toISOString(),
        };
      }
    }

    // Option 2: Placeholder Asset Detection
    if (config.type === 'rule-based' || config.type === 'hybrid') {
      const combinedSource = Object.values(context.sourceContent || {}).join('\n');
      const foundPlaceholders = PLACEHOLDERS.filter(placeholder =>
        combinedSource.toLowerCase().includes(placeholder.toLowerCase())
      );
      if (foundPlaceholders.length > 0) {
        return {
          objectiveId: objective.id,
          verdict: 'fail',
          validationType: config.type,
          ruleResults: { 'placeholder-detection': false },
          passed: false,
          score: 0,
          evidence: [
            {
              kind: 'rule',
              collectedAt: new Date().toISOString(),
              ruleId: 'placeholder-detection',
              passed: false,
              snippet: `Placeholder asset(s) detected: ${foundPlaceholders.join(', ')}. Please use your own assets.`,
            },
          ],
          validatedAt: new Date().toISOString(),
        };
      }
    }

    const validator = this.getValidator(config.type);

    if (!validator) {
      // No validator registered for this type — return pending
      return {
        objectiveId: objective.id,
        verdict: 'pending',
        validationType: config.type,
        validatedAt: new Date().toISOString(),
        warnings: warnings.length > 0 ? warnings : undefined,
      };
    }

    // ── Layer 4: Validation Profiles ──────────────────────────────────────────
    const result = await validator.validate(objective, config, context);
    
    // Bubble up warnings from earlier layers
    if (warnings.length > 0) {
      result.warnings = [...(result.warnings || []), ...warnings];
    }
    
    return result;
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
    return result.overallVerdict === 'pass' && result.objectiveResults.length > 0 &&
      result.objectiveResults.every(objective => objective.verdict === 'pass') &&
      new Set(result.objectiveResults.map(objective => objective.objectiveId)).size === result.objectiveResults.length;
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
