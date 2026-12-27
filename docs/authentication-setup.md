# ATELIER authentication setup

This is a Vite single-page app using Supabase Auth. Email sign-in/create-account already works when the app's public project URL and anon/publishable key are configured. Social buttons are opt-in: do not enable them in a production build before the corresponding provider is configured and tested.

## Redirect URLs

In Supabase Dashboard > Authentication > URL Configuration, set the production Site URL to https://atelierforge.vercel.app/ and add the exact allowed redirects:

- https://atelierforge.vercel.app/
- https://atelierforge.vercel.app/?auth_flow=recovery
- http://localhost:5187/
- http://localhost:5187/?auth_flow=recovery

Use the exact local origin and port printed by Vite (its usual default is 5173; the earlier preview used 5187). If using 127.0.0.1 rather than localhost, allow that exact origin too. Avoid broad wildcards in production.

The browser returns to the app URL after Supabase Auth completes. The **provider's callback URI is different**: copy the callback displayed in the Supabase provider settings, normally https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback. Do not enter the Vercel URL as the provider callback.

## Google first

1. In Google Auth Platform, configure branding, consent/audience, test users when applicable and basic profile/email sign-in scopes only.
2. Create an OAuth web client. Fill in the required authorized origins for ATELIER and register the exact Supabase callback URI as its authorized redirect URI.
3. In Supabase Authentication > Sign In / Providers > Google, enable Google and enter its web client ID and secret. Keep the nonce and security settings at their secure defaults.
4. Set VITE_OAUTH_PROVIDERS=google in local/Vercel app environment and restart/rebuild the Vite app. Test both a fresh account (new onboarding) and a returning account (existing progress).

Official guide: https://supabase.com/docs/guides/auth/social-sign-in/auth-google

## Facebook

1. Create/configure a Meta developer app for Facebook Login. Add the exact Supabase callback to Valid OAuth Redirect URIs and set the requested app domain, privacy policy and data deletion information.
2. Request public_profile and email only. Test with authorized app roles/testers first; check that the account grants a valid email. Complete Meta's applicable production/public access requirements before exposing the button.
3. In Supabase enable Facebook and provide the Meta App ID and App Secret.
4. Update VITE_OAUTH_PROVIDERS=google,facebook and rebuild after both providers pass end-to-end tests.

Official guide: https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook

Never put Google/Facebook client secrets, Supabase service role keys or management tokens into VITE_ variables or frontend code. They belong in the provider/Supabase dashboards. The VITE_SUPABASE_ANON_KEY is the public client key, protected through appropriate database RLS policies.

## Password recovery and account routing

The Forgot Password action sends an email via Supabase with an allowed recovery callback. The app recognizes the PASSWORD_RECOVERY auth event, keeps the learner out of onboarding/progress hydration while resetting, and calls updateUser with the new password. Successful recovery resumes normal account routing; the prior profile/quest state stays attached to that Supabase user ID. Configure email confirmation/reset templates and SMTP delivery before production verification. Sign up shows confirmation guidance only when there is no immediate session.

See https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail and https://supabase.com/docs/guides/auth/redirect-urls.

Before release: verify email confirmation, failed and cancelled provider flows, reset link expiry, successful password update, verified account identity/linking with same email (do not manually merge progress by email), returning-user cloud hydration, first-time onboarding, and logout on a test project/account. Do not assume that a local mock verifies real provider consent or email delivery.
