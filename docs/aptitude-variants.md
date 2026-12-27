# Dynamic aptitude practice: add a numeric template

The question bank remains in `src/data/aptitudeQuests.ts`; this feature does not change it. A template lives in `src/data/aptitudeVariants.ts` and is keyed by the original objective ID. Existing aptitude numerical templates provide 12 bounded variants apiece. Grammar, reading, syllogisms, scheduling and any unknown/changed question stay static. A new mathematical or physics question remains static until its own validated template is registered.

## Learner behavior

- First attempt: authenticated learners get a deterministic per-question variation from a local hash of their account ID, objective ID and source fingerprint. Different learners are likely to receive different question sets, not guaranteed globally unique ones. Neither the ID nor the hash is sent in the answer. Drafts with old plain answers keep their original question.
- Wrong numerical answer: feedback shows the checked variation's solution method. **Try a new variation** clears only that question's selected answer/verdict and selects another index. Correct answers and hints for other questions remain unchanged.
- Each generated question has three layers of help: concept, formula and shortcut, solved example with different inputs. A collapsed formula notebook lists the topics in the current quest. Static questions continue to show their authored hints.
- The current variant index + source signature, selected answer, checked verdict and hint tier stay in the local quest draft. Previous completion results remain credited. Submitted variants are recorded with objective results so learners can review the actual checked variant.
- The submission carries a versioned string with the stable objective ID, signature, finite variant index and selected choice. The validator reconstructs the objective and calculates the choices/expected answer independently of UI state. Invalid indexes, versions, signatures, objective IDs, unknown templates and malformed records fail. Client-side practice grading and XP are not server-authoritative and should not be used for tamper-resistant competitive rankings.

## Add your next math or physics template

1. Write your 10 questions per topic as usual, with stable unique IDs, four unique choices, a reference solution and method hint. Do not replace old IDs after learners use them.
2. Identify each numeric stem's independent parameters, choose safe integer or exact rational ranges, derive every dependent value (including the answer, distractors and explanation) from the same parameters. Don't replace digits using a regex or trust a model to choose the answer.
3. Obtain the original objective fingerprint. In a code test or local script, import `aptitudeQuests` and `aptitudeFingerprint` then print the chosen ID and hash:
   ```ts
   const o = aptitudeQuests.flatMap(q => q.objectives).find(o => o.id === 'apt-physics-o1')!
   console.log(aptitudeFingerprint(o))
   ```
   Use the exact returned signature in the template. It intentionally stops matching if the author changes the stem, answer, options, explanation or hint, so changed content falls back safely. Update the template and tests deliberately when editing a matched question.
4. In the `templates` object in `aptitudeVariants.ts`, add a registry entry. Example physics question (assume constant net force and SI units; use 3 kg and 2 m/s² as the authored canonical inputs so the generated mass of at least 5 kg never duplicates them):
   ```ts
   'apt-physics-o1': template('REPLACE_WITH_REAL_FINGERPRINT',
     "Newton's second law",
     'Acceleration requires knowing net force and mass.',
     'F = m × a',
     'Multiply mass in kg by acceleration in m/s² to get newtons.',
     'Example: 2 kg accelerating at 3 m/s² needs 6 N.',
     n => {
       const m = n + 4, a = 2 + n % 4, f = m * a
       return numeric(
         `A mass of ${m} kg accelerates at ${a} m/s². What net force acts on it?`,
         f, [f + a, f + 2*a, f - a],
         `Net force = ${m} × ${a} = ${f} N.`,
         n, value => plain(value) + ' N'
       )
     }),
   ```
   Example mathematical question (percentage of a quantity; use 75% of 40 as the authored canonical inputs, outside the generated range):
   ```ts
   'apt-percentages-o1': template('REPLACE_WITH_REAL_FINGERPRINT',
     'Percent of a number',
     'A percentage is a fraction out of 100.',
     'Result = quantity × percent/100',
     'Compute 10% by dividing by 10, then scale.',
     'Example: 35% of 200 = 70.',
     n => {
       const quantity = 100 + 20*n, p = 5 + 5*(n%6)
       const result = quantity*p/100
       return numeric(
         `What is ${p}% of ${quantity}?`,
         result, [result+5, result-2, result+10],
         `Multiply ${quantity} by ${p}/100 to get ${result}.`, n
       )
     }),
   ```
   These examples are extension guidance; they are not new questions added to Kasi’s bank. Replace IDs and signatures with the actual authored items before registering. Keep worked-example inputs different from every possible generated stem (choose example parameters outside the generated ranges).
5. Add an independent solver for the new ID in `tests/aptitude-variants.test.mjs` and run it. Exhaust every allowed variant index, verify the displayed prompt, exactly one mathematically equivalent correct option, valid ranges/units, distinct choices, different stems, explanation and retry. Decimal choices are formatted to at most two decimals; ensure the question specifies rounding when needed or use exact integers/reduced fractions instead.
6. Run:
   ```sh
   node tests/aptitude-variants.test.mjs
   npm run build
   ```

To increase diversity beyond 12 variants, expand the bound and independently solve every new index for each template first. Keep existing index-to-question mappings and source signature semantics stable; changing them after release would undermine saved drafts and review. Introduce a versioned mapping with migration if existing generated stems must change.


## Expanded bank (24 divisions)

The curriculum now has 240 authored objectives: 182 registered numerical or physics templates (27 original and 155 added), and 58 static grammar, inference, verbal and constraint-reasoning objectives. Each template has 12 valid generated indices. The canonical question is the fallback, not a thirteenth generated index. New templates use independently authored bounded parameter equations; mathematical answers, displayed inputs, units and explanations follow those equations. A separate solver reads the displayed stem and checks the expected and equivalent choices. The calculation formatter reads tokens only to format the worked calculation; it never changes a question's numbers.

New numerical templates use a reserved parameter seed for a worked example outside the live indices. A selected numerical template offers the existing concept, formula/shortcut and solved example tiers via getAptitudeStudyAid. No AI call or new UI component is needed. All new templates change their correct answer across the finite set, with at least four distinct answers per template. Different accounts may still receive the same index; this is practice variation, not uniqueness or tamper-proof grading. Distractors combine bounded nearby values and specialised remainder choices; some are deliberately simple computational errors.

The source fingerprint and original generator bodies are unchanged. All 40 original objectives retain their exact canonical fields, IDs and choices; the 27 original numerical mappings have been checked against the uploaded source. Existing top-level quest IDs, rewards and boss flags remain. The array now orders quests by Novice, Apprentice, Journeyman and Boss, using the existing difficulty vocabulary. The original apt-01 remains the entry quest; apt-05 and apt-08 are the final two trials. Do not sort lexicographically by ID.

### Local verification without the full repository

Use Node.js 22.18+ (tested on 24.24):
```sh
node tests/aptitude-bank.test.ts
```
It imports only the standalone data modules (type-only imports are erased). It checks count, IDs, order, authored choices, exact numerical answers, all 12 indices, canonical and worked-example answers for newly added numerical objectives, diversity, per-learner seed selection, retry exclusion, stale signatures, restore, wire encoding/decoding and out-of-range metadata. It does not fake the application services or validate XP, persistence in Supabase, rendering, or TypeScript type checking.

### Integration checklist

1. Copy replacement data files into `src/data/`, and tests into `tests/`. Update this guide in its existing repository location (archive uses `docs/` as a suggested destination).
2. Run `node tests/aptitude-variants.test.mjs` (requires the repository's existing esbuild and application modules), then `npm run build` and the app's typecheck/lint/test suite.
3. Ensure all quest navigation uses array order, not numeric ID ordering. Verify novice-to-boss unlocks for new users; resume a legacy learner at their existing active quest. Existing completed quest IDs should remain credited. If active quest IDs are gated by newly inserted predecessors, design a deliberate migration before rollout rather than silently resetting progress. In-progress legacy five-answer drafts need the new five answers; keep existing selections, variants and hints for the original objectives. Test completed-submission review when the current objective list has grown.
4. Verify any hard-coded quest lists, progress percentages, achievement filtering, rank thresholds, XP caps, final-path checks, mentor hints, formula notebook and badge notifications use the expanded data. Existing achievement triggers remain; new achievement IDs ach-apt-003 through ach-apt-006 cover the expanded track. Test rewards are granted only once, and legacy rewards are not revoked.
5. Verify the existing wrong-answer retry UI changes only that numerical question and preserves other answers and hints. Verify static questions have no variation button. Confirm legacy plain answers, previously saved generated submissions, and new generated submissions are validated as intended.
6. Verify that all 24 quests render correctly on desktop and mobile and that ten-objective submissions pass/fail as expected. Do not deploy solely on standalone test success.

No version bump of the variant wire format was made: released mappings remain byte-for-byte equivalent, and new IDs do not need migration of their own.
