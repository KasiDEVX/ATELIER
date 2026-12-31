# Developer panel (staging-first)
The panel separates a read-only production learner overview from the existing synthetic test tools. It never signs in as another learner; the old editable metadata role and frontend email whitelist are removed. Do not deploy the frontend on its own if the owner needs panel access: without the server migration the developer route intentionally fails closed.

## Setup
1. Apply `supabase/migrations/20261229053000_developer_panel.sql` only after verifying the target's existing `public.user_progress` schema. In a fresh staging project, apply the staging baseline and existing security migrations first. This migration does not alter learner rows or automatically grant any account access.
2. On staging create an independent synthetic admin account through normal Auth. In the Supabase SQL Editor (administrator only), confirm the intended account's UUID and verified email. Use the same procedure for the real owner **only after staging tests and approval**. The approved production identity is the existing verified owner account specified by Kasi; never grant based on user_metadata, role claims provided by the client, or unverified email.
3. Substitute the verified UUID and exact matching email into this one-time administrative grant. Do not run it from the frontend or include a secret/service-role key in Vite variables.

```sql
-- Read-only lookup: verify exactly one matching, email-confirmed account.
select id, email, email_confirmed_at
from auth.users
where lower(email) = lower('<approved owner email>');
-- After independently confirming the UUID:
insert into atelier_admin_private.members (user_id, approved_email)
select id, email
from auth.users
where id = '<verified owner UUID>'::uuid
  and email_confirmed_at is not null
  and lower(email) = lower('<approved owner email>')
on conflict (user_id) do nothing;
```

Membership is keyed to Auth UUID and also rechecks the confirmed email in the database for each request. Revoke with an administrator-only delete of that membership row; ordinary users cannot query or modify it. Never grant the private schema to anon/authenticated. No production user was read or changed during development.

## Semantics and limits
Registered/confirmed/last seven-day sign-in counters use Supabase Auth. A completed onboarding count and XP/streak/study/quest/badge fields are synced client practice data, not server-verified or necessarily current. No progress row is distinguished from zero progress. Results are 25 accounts per page; search is literal case-insensitive email substring or exact UUID. The list excludes raw submissions, free-form activity and credentials. The old developer XP, badge, JSON and quest editors are now memory-only simulation; nothing from those tabs is saved or synced.

## Tests
- `npm run build`
- Optional local SQL regression suite: `npm install --prefix test-results/security-db --no-save --no-package-lock @electric-sql/pglite`, then `node tests/admin-panel-db.test.mjs`.
- Browser test with synthetic Auth and REST responses: `node tests/admin-panel.browser.mjs` (set `ADMIN_TEST_CHROMIUM` to a Chromium binary if the Playwright-managed browser is unavailable).
- Before production, verify on the isolated hosted Supabase project: owner account allowed; ordinary account including self-edited metadata refused; anonymous refused; owner-only learner records via RPC; unrelated direct table row access still denied; membership revocation; no live learner data mutations. Hosted staging auth, ordinary learner quest persistence, separate administrator access, search, mobile layout and sandbox isolation passed in the December 31 release. Production membership is granted separately to the independently confirmed owner account before the frontend is released.
