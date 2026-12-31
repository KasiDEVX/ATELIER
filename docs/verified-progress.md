# Verified progress and public ranking

Practice quests, personal XP, and achievements are unchanged and not authoritative. Only completed server-graded aptitude and C/C++ output-tracing quests count toward verified XP and ranking. Frontend coding quests remain practice-only. C/C++ source is never executed.

## Deploy safely

1. Regenerate the initial server catalog from this checkout using `node scripts/generate-verified-catalog.mjs`. Verify it using the same command with `--check`. This checks that the committed, generated server-only catalog and SQL metadata correspond to the current source. Never rewrite an applied release; future curriculum changes require a new migration and corresponding generated catalog version.
2. Apply migrations in chronological order to a fresh staging project, including `20261227153200_verified_progress.sql` and `20261227153201_verified_catalog.sql`. Do not copy production learner data.
3. Deploy the `verified-progress` Edge Function to staging. The gateway JWT check is explicitly disabled in config because the handler independently verifies every bearer token via Supabase Auth before grade or read operations. Supply the standard Supabase URL, anon key and service role environment values to the server, never the browser. Add the exact staging frontend origin to `VERIFIED_ALLOWED_ORIGINS` (comma-separated). Limit production allowed origins to authorized deployments.
4. Smoke with two confirmed staging accounts: status; start next quest; wrong answer and fresh attempt; correct submission; replay; attempt ownership; progression; leaderboard. No direct browser RPC or table writes are permitted. Only the service-role-only authenticated Edge Function can award XP.
5. Deploy backend migrations and function before the frontend, after confirming staging checks pass. Keep legacy progress intact; no existing practice XP is promoted to verified XP.

## API

All actions use POST JSON and an authenticated bearer token. Status returns verifiedXp, completedQuestIds, nextQuestByPath (aptitude, c, cpp). Start takes path and optional next questId and returns attemptId, questId, title, expiresAt, questions. Submit takes attemptId and an answer map keyed by server question UUID; returns the status fields plus passed and earnedXp. Leaderboard returns up to 50 pseudonymous entries (rank, displayName, verifiedXp, completedCount). No user IDs, email addresses or practice scores are returned.

Attempts expire after 20 minutes. Active attempts are reused so refreshing does not reroll. A valid but wrong submission consumes the attempt and awards nothing. Invalid/missing/extra fields are rejected. A pass earns XP once per quest per user, atomically; subsequent submissions of the retained successful attempt grant zero additional XP. Each path has independent prerequisite ordering. Per-account budgets: ten starts, fifteen submissions and thirty combined reads per minute; sixty newly issued attempts per day. Failed/expired non-awarded attempts older than 30 days are removed periodically during starts. Database tables deny raw API access even to normal signed-in learners; the privileged mutation RPCs are service-role-only with a pinned search path. Verified awards are append-only within the application and are removed if the user is deleted.

The app uses a server-generated pseudonym, not a user's profile name or email. The ranking includes participants with verified awards; account deletion also removes their score and attempts.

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
