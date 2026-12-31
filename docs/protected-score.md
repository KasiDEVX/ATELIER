# Server-protected XP and levels

The Community leaderboard shows rank, learner-chosen profile nickname (or player tag / anonymous fallback), XP and level. XP has a single canonical database source. Users may alter their own browser display, but direct writes to their cloud progress have XP and level overwritten by the authoritative database score. Rank and level are not read from user-supplied JSON.

## Starting balances and earning rules

At the one-time protected XP migration, existing confirmed accounts with recorded progress keep their original integer XP balances. The precise database value at migration is used; no special administrator role is granted. Completed catalog quests and previously earned or already-satisfied eligible achievement IDs are frozen at zero incremental XP, because their rewards are included in the starting balance. New accounts start at zero regardless of the value supplied by the client. Level is always floor(total XP / 250) + 1.

Future XP is awarded only by the service-role-only completion RPC. The server checks prerequisites, catalog XP, and either an existing server-approved answer receipt (aptitude, C and C++) or an independent static validation of submitted frontend source against the existing quest rules. Frontend source is text only: no evaluation, execution, fetching GitHub repositories or accepting a client pass flag. Source size is bounded at 24,000 characters for protected grading. Local checks can still provide immediate feedback. The server grade marks completion; an answer check alone does not increase protected XP.

Quest completion also calculates eligible achievement bonuses using the private quest ledger, canonical XP/level and server-recorded timing where applicable. Each quest and bonus is uniquely awarded once. Existing badges and balances are preserved. Client-reported streaks, study duration, hint usage, and similar untrusted telemetry cannot award XP; daily missions remain motivational, and unsupported badges still have achievement points. A completion that fails to reach the service keeps the work for retry; answer paths can explicitly save practice without XP and collect pending XP later when they pass the independent grading check.

## Security boundaries and limitations

All score tables enable RLS and deny raw access to anonymous, authenticated and service roles. Only the designated service-role RPCs use definer privileges with pinned search paths; Edge function validates the authenticated bearer token and permits only strict request fields. Server exposes only a bounded, sanitized chosen profile nickname or player tag, falling back to its anonymous alias for missing or unsafe names. It never returns emails, user IDs, auth metadata or other progress fields. Owner row policies for user_progress remain active; the canonicalizing trigger preserves non-score progress fields. The ordinary player does not get any administrative role.

The server verifies rule-based correctness, not authorship or independent examination conditions. The learning answer bank and practice rules are public, so a determined learner can study or automate solutions. Do not present the leaderboard as cheating-proof or proctored. Historical starting balances intentionally trust the recorded, previously browser-managed scores at the owner's request. Future balance cannot be changed by editing the personal snapshot.

## Staging and release

Generate/check the checked-in 77 quest and server-bonus catalogs with node scripts/generate-score-catalog.mjs --check. Do not rewrite an applied migration or change award values without a new catalog migration. Apply the one-time protected XP migration 20261231053000_protected_quest_xp.sql only once to the explicitly selected database, deploy the score-progress Edge Function (independent JWT verification; gateway verify_jwt false), then deploy the frontend. Do not include unrelated mentor migrations/functions. Use credential-free npm run test:release and real synthetic staging accounts; do not use real learner identities for intrusive tests.
