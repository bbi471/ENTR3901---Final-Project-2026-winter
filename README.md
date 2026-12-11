# ENTR3901---Final-Project-2026-winter

## GameWiseMatch course package

This repository contains the GameWiseMatch product concept, brand/design assets, fictional game and persona data, workflow examples, and course deliverables.

- Read [the course deliverables](docs/course-deliverables.md) for the page inventory, data-source plan, account emails, business reasoning, demo script, and final audit.
- Read [Addendum 2 deliverables](docs/addendum-2-deliverables.md) for agent triage/safety, approval states, the 300-row review analytics dashboard, and game discovery/recommender content.
- Read [Addendum 3 deliverables](docs/addendum-3-deliverables.md) for the 48-game taxonomy, full filter copy and presets, 500-item feedback classification fixture, dashboard captions, and sign-up states.
- Open [the click-through prototype](design/click-through-prototype.html) in a browser to follow the first-time user, returning user, source-failure, vague-request, feedback-review, and account-state flows.
- Open [the synthetic review CSV](data/synthetic_reviews.csv) and [fixture metadata](data/review-fixture-metadata.json) for the 300-row analytics example.
- Open [the synthetic game catalog](data/games.json), [taxonomy](data/taxonomy.json), [feedback fixture](data/feedback.json), and [hard-case explanations](data/feedback-hard-cases.json) for Addendum 3 test data.
- Files under `data/fixtures/`, `data/examples/`, `data/source-fixtures/`, and the fictional catalog/persona files are **synthetic fixtures** for tests and explicitly labeled demos. They are not live research.

The static click-through prototype does not submit forms or fetch external data. The separate Next.js app described below has working client flows, but credentials, live external-data connectors, and deployment configuration still require developer setup.

## Runnable Next.js app

The app is in [`web/`](web/). It includes combined game and feedback filters, a feedback-classification dashboard that computes its evaluation metrics from the synthetic gold labels at runtime, and Supabase email/password account flows. The classifier currently uses its deterministic rule-based fallback; no hosted LLM/agent provider or live public game-data connector is configured. All catalog and feedback rows shown by the app are synthetic fixtures, not live research.

### Local setup

Use Node.js 20.9 or later and npm. From the repository root:

```sh
cd web
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `web/.env.local` to enable account actions. Without them, the public catalog and feedback dashboard remain usable, while account forms display a configuration notice and stay disabled. `NEXT_PUBLIC_SITE_URL` is optional on localhost (the app uses `http://localhost:3000`); for Codespaces, set it to the workspace's actual forwarded HTTPS URL.

The fixture-sync script reads the canonical synthetic files from the repository's `data/` directory and prepares the app's ignored generated data. For a Vercel deployment with `web/` as the Root Directory, configure the project to include source files outside that directory so the script can read `../data`. This monorepo deployment setting has not been exercised against a live Vercel project.

Useful commands, run from `web/`:

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

### Supabase email-auth setup

1. In Supabase **Authentication → Providers → Email**, enable email/password sign-up and require email confirmation.
2. In **Authentication → URL Configuration**, set **Site URL** to the canonical production origin, for example `https://your-app.example`. Add exact callback URLs for production and local testing:
   - `https://your-app.example/auth/confirm`
   - `http://localhost:3000/auth/confirm`
   - Add your Codespaces forwarded URL plus `/auth/confirm`.
   - For Vercel previews, add the documented wildcard form `https://*-<team-or-account-slug>.vercel.app/**`. Restrict it to your team/account pattern; do not use a broad wildcard in production.
3. Configure the **Confirm signup** email template to link directly to the app's token-verification route:

   ```html
   <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=email">Confirm your email</a>
   ```

   Configure **Reset Password** similarly, using `type=recovery`:

   ```html
   <a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}&type=recovery">Reset your password</a>
   ```

   The app's `/auth/confirm` route calls Supabase `verifyOtp` with the token hash and redirects successful confirmations to the app. Keep the Supabase variables unchanged in the template. If customizing the templates, keep the full confirmation/reset message clear and include a fallback instruction for users who cannot open the link.
4. Configure custom SMTP before sending to external inboxes or using this beyond a demo. Supabase's default SMTP is restricted to authorized project/team addresses and currently documents a limit of 2 emails per hour; these limits may change. Add SMTP credentials only in the Supabase dashboard, never in the repository.
5. In Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for the required environments. Set `NEXT_PUBLIC_SITE_URL` to the canonical app URL in **Production** only; do not set it to production for Preview. Enable Vercel system environment variables so the app can use `VERCEL_ENV` and `VERCEL_URL` to construct preview redirects. For Codespaces, provide the active forwarded HTTPS origin through `NEXT_PUBLIC_SITE_URL`.

The password-reset confirmation is intentionally identical for existing and unknown addresses. Supabase may also obfuscate duplicate sign-up responses; the app therefore uses generic account copy rather than relying on email-existence disclosure. Verification/resend actions have a client cooldown, but Supabase's server-side limits remain authoritative.

### Supabase/Vercel behavior: verified vs assumed

**Verified against current official docs on 2026-12-11**

- Supabase `signUp` accepts `emailRedirectTo`; redirect destinations must be on the Auth redirect allow list, and Site URL is the fallback. The redirect guide documents the Vercel preview pattern used above.
- Supabase SSR uses `@supabase/ssr` clients with cookie adapters. The Next.js guide says Next 16 uses `proxy.ts`, recommends `getClaims()` for refreshing/validating auth state, and requires applying cache-control headers returned by `setAll` to avoid cached responses exposing sessions. The app's proxy does this.
- Supabase email templates support `{{ .TokenHash }}` and `{{ .RedirectTo }}`. Supabase's current default SMTP restrictions/rate limit are stated above as changeable documentation values, not a delivery guarantee.
- Vercel documents `VERCEL_ENV`, `VERCEL_URL` (domain without scheme), and `VERCEL_PROJECT_PRODUCTION_URL` (production domain without scheme). The app uses preview deployment URLs for preview redirects and the configured production origin for production.

**Assumptions / developer-side verification still required**

- The correct Supabase project, its auth settings, redirect allow list, email template, SMTP provider, DNS, and deliverability are not configured in this repository. No external inbox delivery or live email confirmation has been tested.
- Vercel deployment, project Root Directory behavior, access to the parent `data/` fixtures, preview domain shape, and production environment settings are not verified in a live project.
- Codespaces hostnames are workspace-specific; set and allow-list the actual forwarded origin.
- A real OAuth provider, LLM-backed agent service, live data API/scraper, production persistence layer, and operator monitoring are not configured.

Official references: [Supabase redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls), [Supabase SSR client and caching guidance](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [Supabase email templates](https://supabase.com/docs/guides/auth/auth-email-templates), [Supabase custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp), [Vercel system environment variables](https://vercel.com/docs/environment-variables/system-environment-variables), and [Next.js `proxy.ts`](https://nextjs.org/docs/app/api-reference/file-conventions/proxy).

### Auth test matrix

The Playwright suite mocks Supabase HTTP responses. It verifies UI behavior and redirects locally, but does not prove actual Supabase auth, email delivery, or deployment configuration.

| Scenario | Playwright/mock coverage | Local/Codespaces/Preview/Production manual verification |
|---|---|---|
| New user signs up, receives email, confirms, enters app | Mocked sign-up success and cooldown UI | Required with a real external inbox in each deployed environment |
| Sign-in before email confirmation | Mocked `email_not_confirmed` response and resend affordance | Verify against the configured Supabase project |
| Resend verification and rate limit | Cooldown UI and resend affordance; live provider limit not exercised | Verify delivery, cooldown, and provider error handling |
| Duplicate sign-up | Mocked `email_exists` response and generic privacy-safe copy | Supabase may return an obfuscated success-shaped response; confirm generic UI for both cases |
| Expired/invalid confirmation link | Route behavior is not yet covered by Playwright | Test expired, reused, and malformed links |
| Password reset and update | Generic reset confirmation UI only | Verify reset email, link callback, and password update |
| Redirect origin | Local mocked UI can exercise local origin | Verify Codespaces forwarded URL, Vercel preview, and production allow-list entries |

**Status:** Typecheck, lint, unit tests, Playwright auth/filter mocks, and production build pass locally. The real-inbox, Supabase-project, Codespaces, Vercel Preview, and production matrix is not run; those checks are developer-side work because project credentials and deployed URLs are not available here.