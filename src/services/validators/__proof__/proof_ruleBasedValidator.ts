/**
 * End-to-end proof: Validation Architecture
 * 
 * Demonstrates the full chain:
 *   ValidationService → ValidatorStrategy → RuleEvaluator → RuleEvidence
 *
 * Run with: npx tsx src/services/validators/__proof__/proof_ruleBasedValidator.ts
 */

import { ValidationService } from '../../validationService';
import { ruleBasedValidator, getImplementedRuleIds } from '../ruleBasedValidator';
import type {
  ValidatedObjective,
  ValidationContext,
  RuleBasedValidationConfig,
} from '../../../types/validation';


// ── Test Data ────────────────────────────────────────────────────────────────

const PASSING_HTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Form Quest</title>
</head>
<body>
  <form action="/submit" method="post">
    <fieldset>
      <legend>Personal Info</legend>
      <label for="name">Name</label>
      <input type="text" id="name" name="name" required>
      <label for="email">Email</label>
      <input type="email" id="email" name="email" required>
    </fieldset>
  </form>
</body>
</html>
`;

const FAILING_HTML = `
<!DOCTYPE html>
<html lang="en">
<head><title>No Form Here</title></head>
<body>
  <h1>Hello World</h1>
  <p>This page has no form elements at all.</p>
</body>
</html>
`;

const PARTIAL_HTML = `
<!DOCTYPE html>
<html>
<body>
  <form action="/submit">
    <label for="x">Name</label>
    <input id="x" type="text">
  </form>
</body>
</html>
`;

const objective: ValidatedObjective = {
  id: 'html-04-o2',
  description: 'Associate every input with a <label> using for/id',
  validation: {
    type: 'rule-based',
    rules: ['contains-form-tag', 'contains-label-tag', 'contains-fieldset', 'contains-legend'],
  } as RuleBasedValidationConfig,
};

function makeContext(html: string): ValidationContext {
  return {
    questId: 'html-04',
    category: 'HTML',
    submissionUrl: 'https://github.com/test/form-quest',
    attemptNumber: 1,
    sourceContent: { 'index.html': html },
  };
}


// ── Run Tests ────────────────────────────────────────────────────────────────

async function main() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('  VALIDATION ARCHITECTURE — END-TO-END PROOF');
  console.log('═══════════════════════════════════════════════════════\n');

  // Show implemented rules
  console.log('Implemented evaluators:', getImplementedRuleIds());
  console.log('');

  // Create service and register real validator (replacing the stub)
  const service = new ValidationService();
  service.registerValidator(ruleBasedValidator);

  // ── Test 1: All rules pass ──
  console.log('─── Test 1: PASSING HTML (all 4 tags present) ───\n');
  const passResult = await service.validateObjective(objective, makeContext(PASSING_HTML));
  printResult(passResult);

  // ── Test 2: All rules fail ──
  console.log('\n─── Test 2: FAILING HTML (no form elements) ───\n');
  const failResult = await service.validateObjective(objective, makeContext(FAILING_HTML));
  printResult(failResult);

  // ── Test 3: Partial pass ──
  console.log('\n─── Test 3: PARTIAL HTML (form + label, no fieldset/legend) ───\n');
  const partialResult = await service.validateObjective(objective, makeContext(PARTIAL_HTML));
  printResult(partialResult);

  // ── Test 4: Partial with threshold ──
  console.log('\n─── Test 4: PARTIAL HTML with passThreshold=2 ───\n');
  const thresholdObjective: ValidatedObjective = {
    ...objective,
    validation: {
      type: 'rule-based',
      rules: ['contains-form-tag', 'contains-label-tag', 'contains-fieldset', 'contains-legend'],
      passThreshold: 2,
    } as RuleBasedValidationConfig,
  };
  const thresholdResult = await service.validateObjective(thresholdObjective, makeContext(PARTIAL_HTML));
  printResult(thresholdResult);

  // ── Test 5: Full quest validation ──
  console.log('\n─── Test 5: FULL QUEST (multiple objectives) ───\n');
  const objectives: ValidatedObjective[] = [
    {
      id: 'html-04-o1',
      description: 'Create a form with multiple input types',
      validation: { type: 'rule-based', rules: ['contains-form-tag'] },
    },
    {
      id: 'html-04-o2',
      description: 'Associate inputs with labels',
      validation: { type: 'rule-based', rules: ['contains-label-tag'] },
    },
    {
      id: 'html-04-o4',
      description: 'Group fields in fieldset with legend',
      validation: { type: 'rule-based', rules: ['contains-fieldset', 'contains-legend'] },
    },
  ];
  const questResult = await service.validateQuest('html-04', objectives, makeContext(PASSING_HTML));
  console.log(`  Quest:   ${questResult.questId}`);
  console.log(`  Status:  ${questResult.status}`);
  console.log(`  Verdict: ${questResult.overallVerdict}`);
  console.log(`  Can complete: ${service.canComplete(questResult)}`);
  console.log(`  Objectives:`);
  for (const r of questResult.objectiveResults) {
    console.log(`    ${r.verdict === 'pass' ? '✓' : '✗'} ${r.objectiveId} → ${r.verdict} (${Object.values(r.ruleResults || {}).filter(Boolean).length}/${Object.keys(r.ruleResults || {}).length} rules)`);
  }

  // ── Test 6: No source content ──
  console.log('\n─── Test 6: NO SOURCE CONTENT (guard clause) ───\n');
  const emptyCtx: ValidationContext = {
    questId: 'html-04',
    category: 'HTML',
    submissionUrl: 'https://github.com/test/empty',
    attemptNumber: 1,
  };
  const emptyResult = await service.validateObjective(objective, emptyCtx);
  printResult(emptyResult);

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  ALL TESTS COMPLETE');
  console.log('═══════════════════════════════════════════════════════\n');
}

function printResult(result: import('../../../types/validation').ObjectiveValidationResult) {
  console.log(`  Objective: ${result.objectiveId}`);
  console.log(`  Verdict:   ${result.verdict}`);
  console.log(`  Strategy:  ${result.validationType}`);

  if (result.ruleResults) {
    console.log(`  Rules:`);
    for (const [id, passed] of Object.entries(result.ruleResults)) {
      console.log(`    ${passed ? '✓' : '✗'} ${id}`);
    }
  }

  if (result.evidence && result.evidence.length > 0) {
    console.log(`  Evidence:`);
    for (const e of result.evidence) {
      if (e.kind === 'rule') {
        const re = e as import('../../../types/validation').RuleEvidence;
        const loc = re.lineNumber ? ` (line ${re.lineNumber})` : '';
        console.log(`    [${re.passed ? 'PASS' : 'FAIL'}] ${re.ruleId}${loc}: ${re.snippet}`);
      }
    }
  }
}

main().catch(console.error);
