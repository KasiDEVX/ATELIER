// ─────────────────────────────────────────────────────────────────────────────
// Atelier Quest Validation — Type System
// ─────────────────────────────────────────────────────────────────────────────
// Architecture-only. No evaluation logic lives here.
// These types define the contracts that future validators implement against.
// ─────────────────────────────────────────────────────────────────────────────


// ── Strategy Enums ───────────────────────────────────────────────────────────

/** The four supported validation strategies */
export type ValidationType = 'manual' | 'rule-based' | 'ai-review' | 'hybrid';

/** Confidence level returned by AI or hybrid validators */
export type ValidationConfidence = 'high' | 'medium' | 'low';

/** Final verdict for a single objective */
export type ValidationVerdict = 'pass' | 'fail' | 'needs-review' | 'pending';

/** Aggregate quest status across all objectives */
export type QuestValidationStatus =
  | 'pending'       // Not yet validated
  | 'in-review'     // Validation in progress
  | 'passed'        // All objectives passed
  | 'failed'        // One or more required objectives failed
  | 'partial';      // Some objectives passed, some need review

/** Rule severity determines whether failure blocks completion */
export type RuleSeverity = 'required' | 'recommended';

/** Category scoping for rules — matches learning path categories + universal */
export type RuleCategory = 'html' | 'css' | 'js' | 'react' | 'universal';


// ── Validation Rule ──────────────────────────────────────────────────────────

/** A single deterministic rule that can be evaluated against submitted code */
export interface ValidationRule {
  /** Unique rule identifier, e.g. "contains-label-tag" */
  id: string;

  /** Human-readable description shown in UI feedback */
  description: string;

  /** Which learning path category this rule applies to */
  category: RuleCategory;

  /** Whether failure blocks quest completion or is advisory */
  severity: RuleSeverity;

  /** Optional tags for filtering/grouping in the registry */
  tags?: string[];
}

/** Registry of all available rules, keyed by rule ID */
export type ValidationRuleRegistry = Record<string, ValidationRule>;


// ── Per-Objective Validation Config ──────────────────────────────────────────
// Each quest objective can declare one of these configs.
// Objectives without a config default to 'manual'.

/** Manual: instructor/mentor reviews and approves */
export interface ManualValidationConfig {
  type: 'manual';
  /** Guidance hint for the reviewer about what to look for */
  reviewerHint?: string;
}

/** Rule-based: deterministic checks against submitted code */
export interface RuleBasedValidationConfig {
  type: 'rule-based';
  /** Rule IDs from the ValidationRuleRegistry */
  rules: string[];
  /** Minimum rules that must pass to consider this objective passed. Defaults to all. */
  passThreshold?: number;
}

/** AI review: LLM evaluates the submission against criteria */
export interface AIReviewValidationConfig {
  type: 'ai-review';
  /** Custom evaluation prompt override */
  prompt?: string;
  /** What the AI should check for — natural language criteria */
  criteria: string[];
  /** Minimum confidence to auto-pass without human review. Defaults to 'high'. */
  minConfidence?: ValidationConfidence;
}

/** Hybrid: rule-based first, then AI review for edge cases or enrichment */
export interface HybridValidationConfig {
  type: 'hybrid';
  /** Rule IDs for the deterministic first pass */
  rules: string[];
  /** AI fallback criteria */
  aiCriteria: string[];
  /** When to invoke the AI layer */
  aiTrigger: 'always' | 'on-rule-fail';
}

/** Union of all per-objective validation configurations */
export type ObjectiveValidationConfig =
  | ManualValidationConfig
  | RuleBasedValidationConfig
  | AIReviewValidationConfig
  | HybridValidationConfig;


// ── Validation Evidence ──────────────────────────────────────────────────────
// Evidence types for future repository analysis. Validators will produce these
// as proof artifacts attached to results.

/** Known evidence discriminator values */
export type EvidenceKind = 'rule' | 'ai' | 'manual' | 'repository' | 'live-url' | 'file-upload';

/** Base evidence interface — all evidence types extend this */
export interface ValidationEvidence {
  /** Discriminator for the evidence type */
  kind: EvidenceKind;
  /** When this evidence was collected */
  collectedAt: string;
}

/** Evidence from static code analysis / rule matching */
export interface RuleEvidence extends ValidationEvidence {
  kind: 'rule';
  /** The rule that was evaluated */
  ruleId: string;
  /** Whether the rule passed */
  passed: boolean;
  /** File path within the repo where the match was found (or expected) */
  filePath?: string;
  /** Line number of the match */
  lineNumber?: number;
  /** The matched (or expected) code snippet */
  snippet?: string;
}

/** Evidence from AI review analysis */
export interface AIEvidence extends ValidationEvidence {
  kind: 'ai';
  /** The AI model used */
  model?: string;
  /** Confidence of the AI's verdict */
  confidence: ValidationConfidence;
  /** Natural language feedback from the AI */
  feedback: string;
  /** Specific criteria that were evaluated */
  criteriaResults?: Array<{
    criterion: string;
    passed: boolean;
    reasoning?: string;
  }>;
}

/** Evidence from manual/peer review */
export interface ManualEvidence extends ValidationEvidence {
  kind: 'manual';
  /** Who performed the review (user ID, 'ai-mentor', etc.) */
  reviewerId: string;
  /** Free-form reviewer notes */
  notes: string;
  /** Whether the reviewer approved */
  approved: boolean;
}

/** Evidence from repository metadata analysis (future: cloning, file listing) */
export interface RepositoryEvidence extends ValidationEvidence {
  kind: 'repository';
  /** The repository URL that was analyzed */
  repositoryUrl: string;
  /** Files discovered in the repository */
  fileList?: string[];
  /** Primary language detected */
  primaryLanguage?: string;
  /** Total file count */
  fileCount?: number;
  /** Whether the repo appears to be a valid project (not empty/forked) */
  isOriginalWork?: boolean;
}

/** Evidence from live URL analysis (deployed project verification) */
export interface LiveUrlEvidence extends ValidationEvidence {
  kind: 'live-url';
  /** The live URL that was analyzed */
  url: string;
  /** HTTP status code returned */
  httpStatus?: number;
  /** Whether the page loaded successfully */
  isAccessible: boolean;
  /** Page title extracted from <title> tag */
  pageTitle?: string;
  /** Screenshot path if captured */
  screenshotPath?: string;
  /** Lighthouse/performance score if measured */
  performanceScore?: number;
}

/** Evidence from file upload analysis (direct code submission) */
export interface FileUploadEvidence extends ValidationEvidence {
  kind: 'file-upload';
  /** Original filename as uploaded */
  fileName: string;
  /** File MIME type */
  mimeType: string;
  /** File size in bytes */
  fileSize: number;
  /** SHA-256 hash of the file contents for integrity */
  contentHash?: string;
  /** Detected programming language */
  detectedLanguage?: string;
}

/** Union of all evidence types */
export type AnyValidationEvidence =
  | RuleEvidence
  | AIEvidence
  | ManualEvidence
  | RepositoryEvidence
  | LiveUrlEvidence
  | FileUploadEvidence;


// ── Validation Results ───────────────────────────────────────────────────────

/** Result of validating a single objective */
export interface ObjectiveValidationResult {
  /** The objective that was validated */
  objectiveId: string;
  /** Final verdict */
  verdict: ValidationVerdict;
  /** Which strategy produced this result */
  validationType: ValidationType;
  /** Per-rule pass/fail map (for rule-based and hybrid) */
  ruleResults?: Record<string, boolean>;
  /** Extended fields for sandbox validation reporting */
  passed?: boolean;
  score?: number;
  totalRules?: number;
  passedRules?: string[];
  failedRules?: string[];
  /** Non-failing warning messages (e.g. anti-copy warnings) */
  warnings?: string[];
  /** AI confidence level (for ai-review and hybrid) */
  aiConfidence?: ValidationConfidence;
  /** AI feedback text (for ai-review and hybrid) */
  aiFeedback?: string;
  /** Manual reviewer notes */
  reviewerNotes?: string;
  /** Evidence artifacts supporting the verdict */
  evidence?: AnyValidationEvidence[];
  /** Deterministic generated practice variant used for review. */
  answerVariant?: { version: 1; index: number; signature: string };
  /** When this objective was validated */
  validatedAt?: string;
}

/** Aggregate result for an entire quest submission */
export interface QuestValidationResult {
  /** The quest that was validated */
  questId: string;
  /** Aggregate status across all objectives */
  status: QuestValidationStatus;
  /** Per-objective validation results */
  objectiveResults: ObjectiveValidationResult[];
  /** Rolled-up verdict (pass only if all required objectives pass) */
  overallVerdict: ValidationVerdict;
  /** When the validation completed */
  validatedAt?: string;
  /** How many times this quest has been submitted for validation */
  attemptNumber: number;
}


// ── Validation Context ───────────────────────────────────────────────────────
// Contextual data passed to every validator strategy.

export interface ValidationContext {
  /** The quest being validated */
  questId: string;
  /** Learning path category: 'HTML', 'CSS', 'JavaScript', 'React' */
  category: string;
  /** The submitted GitHub repository URL */
  submissionUrl: string;
  /** Which attempt this is (1-indexed) */
  attemptNumber: number;
  /** Results from previous validation attempts, if any */
  previousResults?: ObjectiveValidationResult[];
  /**
   * Raw source content keyed by filename.
   * Used by validators that evaluate code directly (e.g. rule-based HTML checks).
   * Future repo-fetching services will populate this from GitHub.
   */
  sourceContent?: Record<string, string>;
}


// ── Validation Profiles ──────────────────────────────────────────────────────

export type ValidationProfileId =
  // HTML
  | 'htmlDocumentChallenge'
  | 'navigationChallenge'
  | 'tableChallenge'
  | 'formChallenge'
  | 'semanticPageChallenge'
  | 'mediaEmbedChallenge'
  | 'ariaChallenge'
  | 'nativeInteractiveChallenge'
  | 'seoMetaChallenge'
  | 'accordionChallenge'
  // CSS
  | 'cssTokensChallenge'
  | 'cssCardChallenge'
  | 'flexboxLayoutChallenge'
  | 'cssGridChallenge'
  | 'cssAnimationChallenge'
  | 'responsiveLayoutChallenge'
  | 'cssAdvancedTokensChallenge'
  | 'scrollDrivenChallenge'
  | 'typographyChallenge'
  // JS
  | 'jsVariablesChallenge'
  | 'domManipulationChallenge'
  | 'arrayMethodsChallenge'
  | 'asyncFetchChallenge'
  | 'closureChallenge'
  | 'eventDelegationChallenge'
  | 'esModuleChallenge'
  | 'jsPerformanceChallenge'
  | 'localStorageChallenge'
  // React
  | 'reactComponentChallenge'
  | 'reactFormChallenge'
  | 'reactEffectChallenge'
  | 'reactContextChallenge'
  | 'reactStateManagementChallenge'
  | 'reactQueryChallenge'
  | 'reactTestChallenge'
  | 'reactPerformanceChallenge'
  // Bosses
  | 'htmlBossChallenge'
  | 'cssBossChallenge'
  | 'jsBossChallenge'
  | 'reactBossChallenge';

export interface ValidationProfile {
  id: ValidationProfileId;
  description: string;
  objectives: ObjectiveValidationConfig[];
}


// ── Validated Objective ──────────────────────────────────────────────────────
// Extended Objective interface for use in quest definitions.
// Augments the base Objective with an optional validation config.

export interface ValidatedObjective {
  id: string;
  description: string;
  completed?: boolean;
  /** Validation strategy for this objective. Defaults to 'manual' if omitted. */
  validation?: ObjectiveValidationConfig;
}

