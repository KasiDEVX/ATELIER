# Verified progress and public ranking

The public leaderboard is now backed by the separate protected-score system described in [protected-score.md](protected-score.md). The earlier verified and historical data below remains available to the server as evidence and migration provenance, rather than being shown as two XP totals in the UI.

Practice quests, personal XP, and achievements are unchanged and not authoritative. Only server-graded aptitude and C/C++ output-tracing quests count as verified XP. Community ranking also includes a separately labelled, one-time historical credit for previously recorded eligible completions. Frontend coding quests remain practice-only. C/C++ source is never executed.

## Deploy safely

1. Regenerate the initial server catalog from this checkout using `node scripts/generate-verified-catalog.mjs`. Verify it using the same command with `--check`. This checks that the committed, generated server-only catalog and SQL metadata correspond to the current source. Never rewrite an applied release; future curriculum changes require a new migration and corresponding generated catalog version.
2. Apply migrations in chronological order to a fresh staging project, including `20261227153200_verified_progress.sql` and `20261227153201_verified_catalog.sql`. Do not copy production learner data.
3. Deploy the `verified-progress` Edge Function to staging. The gateway JWT check is explicitly disabled in config because the handler independently verifies every bearer token via Supabase Auth before grade or read operations. Supply the standard Supabase URL, anon key and service role environment values to the server, never the browser. Add the exact staging frontend origin to `VERIFIED_ALLOWED_ORIGINS` (comma-separated). Limit production allowed origins to authorized deployments.
4. Smoke with two confirmed staging accounts: status; start next quest; wrong answer and fresh attempt; correct submission; replay; attempt ownership; progression; leaderboard. No direct browser RPC or table writes are permitted. Only the service-role-only authenticated Edge Function can award XP.
5. Deploy backend migrations and function before the frontend, after confirming staging checks pass. Keep legacy progress intact; no existing practice XP is promoted to verified XP.

## API

All actions use POST JSON and an authenticated bearer token. Status returns verifiedXp, completedQuestIds, legacyXp, legacyQuestIds, nextQuestByPath (aptitude, c, cpp). Start takes path and optional next questId and returns attemptId, questId, title, expiresAt, questions. Submit takes attemptId and an answer map keyed by server question UUID; returns the status fields plus passed and earnedXp. Leaderboard returns up to 50 pseudonymous entries (rank, displayName, verifiedXp, legacyXp, completedCount). No user IDs, email addresses or practice scores are returned.

Attempts expire after 20 minutes. Active attempts are reused so refreshing does not reroll. A valid but wrong submission consumes the attempt and awards nothing. Invalid/missing/extra fields are rejected. A pass earns XP once per quest per user, atomically; subsequent submissions of the retained successful attempt grant zero additional XP. Each path has independent prerequisite ordering. Per-account budgets: ten starts, fifteen submissions and thirty combined reads per minute; sixty newly issued attempts per day. Failed/expired non-awarded attempts older than 30 days are removed periodically during starts. Database tables deny raw API access even to normal signed-in learners; the privileged mutation RPCs are service-role-only with a pinned search path. Verified awards are append-only within the application and are removed if the user is deleted.

The app uses a server-generated pseudonym, not a user's profile name or email. The ranking includes participants with verified awards or migrated historical credit; account deletion also removes their score and attempts.

## Limits

Verified means that the server, not a browser payload, checked an answer against its own snapshot and awarded a fixed score. It does not mean cheating is impossible: the existing practice questions and source answers (including numerical variants) are publicly available. The server randomizes applicable objective variants and choice order, but a determined user can look up or automate known answers. A separate private assessment bank is required before claiming assessment integrity. No proctoring or hidden execution is implemented. Database owner/administrator privileges remain trusted.

## Local checks

- `node scripts/generate-verified-catalog.mjs --check`
- Install PGlite into the already ignored test folder, if absent: `npm install --prefix test-results/security-db --no-save --ignore-scripts @electric-sql/pglite@0.6.4`.
- `node tests/verified-progress-db.test.mjs` verifies database privileges, grading, ownership, prerequisites, expiry, replay, separate accounts and rate budgets against an isolated PostgreSQL-compatible instance. PGlite serializes its own requests; inspect the per-user SQL lock and test truly concurrent requests in staging.
- `node tests/verified-progress-handler.test.mjs` verifies request shape, auth, safe response fields, origin and size bounds using a mocked dispatcher. Real JWT and transport smoke remains a staging step.
- `node tests/verified-catalog.test.mjs` runs the complete released catalog and generated SQL metadata against PGlite, grades every quest, and checks the final verified XP and progression.

## Production/staging migration history note

Production has the original 20260614173648 migration followed by the baseline, ownership boundary, verified progress, verified catalog and developer panel. The isolated staging project was initialized using the baseline rather than the historical production migration. Do not blindly run an include-all push into an already initialized staging database; compare its actual migration history and apply only the intended missing migration. The deferred mentor quota and function are not included in this release.

## Unified normal quest verification (all answer paths)

Aptitude, C and C++ now use the normal answer screen, including existing hints, formula notebooks, local answer checks and number variations. On submission the browser sends the actual answer strings and the displayed variant index plus a SHA-256 fingerprint of the displayed question (not a client verdict, identity or XP). The authenticated Edge Function independently materializes the matching released server catalog variant. The new service-role-only practice RPC issues and consumes a server-owned attempt atomically using the existing exact grader, sequence lock, rate limits and unique award ledger. A duplicate successful request returns zero additional verified XP. A stale/mismatched question, malformed answer, wrong answer or skipped verified prerequisite cannot award XP.

Unlike the legacy separate start/submit challenge, the exact practice variant is reconstructed at submission time. This verifies answer correctness, not independent work: the practice answer bank remains public, and hints and retries are intentionally allowed. No claim of exam/proctoring integrity is made. The legacy challenge API remains valid for older clients.

The personal quest is still saved using the normal practice completion and reward flow; verified XP is independent and not duplicated. A user with already-awarded verified XP can complete personal practice without a second ranking award. Earlier synced personal completions are not promoted to verified XP automatically: original responses and server receipts were not retained. The historical-credit migration below recognizes eligible recorded completions without claiming server grading. The normal quest screen offers a catch-up action for each next eligible completed quest, which awards verified XP only, and Community opens the ordinary quest rather than a second challenge screen. If the server is unavailable, answers remain in the local draft and learners can explicitly save practice only; the app does not silently claim verification. Prerequisites remain enforced against verified and frozen migrated quest credits. For learners with legacy verified progress ahead of personal progress, the Community entry routes to the current unlocked personal quest.

New migration: 20261231041200_unified_practice_verification.sql. It is additive; do not rewrite existing migrations. Apply to an isolated staging database, deploy verified-progress, then validate the normal quest flow and separately approved production release. Run node tests/unified-practice.test.mjs to check real catalog fingerprint parity, malformed requests, grading, sequence and replay protections for all three paths.

## One-time historical ranking credit

Migration 20261231051200_legacy_quest_credit.sql takes a one-time snapshot of completed eligible aptitude/C/C++ quests with matching completed answer submissions and pass records belonging to confirmed non-anonymous accounts. It assigns current catalog XP for each unique quest, not the client-reported XP balance. Existing personal progress and achievements are untouched. The legacy ledger is not browser-writable, and later edits to personal progress cannot add legacy credit.

The Community total is verified XP plus remaining historical credit. It counts each quest only once; server-graded results replace any historical credit for the same quest. The next quest skips already credited quests, while learners may optionally re-answer a credited quest to upgrade its provenance. Unknown quest IDs, incomplete/failed records and frontend coding quests remain excluded. Historical credit is not independently verified; a previously forged client snapshot cannot be conclusively distinguished from legitimate pre-cutover practice.

Deploy the migration and the updated verified-progress Edge Function before the new frontend. A production deployment requires the separate approval and exact target verification. Use synthetic staging accounts only. Never rerun a backfill against live progress after cutover.

Release checks from a clean checkout: npm ci, npx playwright install chromium, npm run test:release. The release gate covers catalog parity, SQL permissions/credit/verification, response redaction, Community view, Developer Mode navigation, all C/C++ submission paths and the production build.