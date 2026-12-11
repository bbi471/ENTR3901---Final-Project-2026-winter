# GameWiseMatch course deliverables

## Status and scope

This package extends the existing GameWiseMatch concept and fixtures. The repository currently has no Next.js application source, authentication provider, live data connector, or deployment configuration. The HTML prototype is a click-through design artifact; it does not authenticate users or make network requests. Those are developer-side deliverables and are marked as such in the audit below.

The five branches below are mapped from the scenarios already present in `data/examples/` and `data/fixtures/branch_cases.json`. If an earlier course brief defined different branch names, reconcile them before implementation.

## Step 2 — page inventory and complete screen content

All screens use the GameWiseMatch logo, Manrope headings, Atkinson Hyperlegible body text, the light/dark palette in `design/tokens.json`, keyboard-visible focus, labeled controls, and the shared navigation. No page should ship as a blank placeholder.

| Route / screen | Complete page purpose and content |
|---|---|
| `/` Landing | “Find the right story for your game.” Explain research-backed planning, show the six agents, explain human approval, and present “Create a strategy” and “Explore a synthetic fixture” actions. Include the data-source disclosure and footer links. |
| `/sign-up` | “Make your next content plan with purpose.” Email, password, confirm password, password guidance, consent to terms/privacy, “Create account,” “Continue with Google,” “Continue with Discord,” and “Already have an account? Sign in.” |
| `/sign-in` | “Welcome back to GameWiseMatch.” Email and password, “Sign in,” “Forgot password?,” Google and Discord OAuth buttons, and “New here? Create an account.” |
| `/sign-in/error` | “We couldn’t sign you in with those details.” Ask the user to check their details; offer retry, reset password, and account creation. Do not disclose whether an email address exists. |
| `/password-reset` | “Reset your password.” Email field, “Send reset link,” and a return-to-sign-in link. Show the same confirmation whether or not an account exists. |
| `/check-inbox` | “Check your inbox.” Say that if the address can receive mail, it will receive next steps; include “Resend email” with cooldown text, change-email, and return-to-sign-in actions. |
| `/verify-email` | “Confirm your email.” Explain the one-time link, with “Send a new verification link” and “Sign in” actions. Expired and invalid links receive explicit recovery copy. |
| `/email-verified` | “Email confirmed.” Confirm the state and offer “Start your first strategy” and “Go to sign in.” |
| `/dashboard` | “Your next strategy starts here.” New-strategy action, saved Mosslight Harbor and Iron Orchard examples clearly labeled “synthetic fixture,” approval queue count, recent activity, and links to Personas, Calendar, Saved strategies, Help, and Settings. |
| `/strategies/new` | “What do you want your content to do?” Required game/niche, measurable goal, and platform; optional audience context and notes; example values; privacy/data note; “Review my request.” |
| `/strategies/progress` | Show the current request and all six agents with completed/current/waiting states. Display source names, timestamps, branch state, and a “Stop run” action. Never imply that a fixture was fetched live. |
| `/strategies/result` | Show evidence with source/time, source limitations, persona pattern (not a real person), three pillars, four-week preview, Writer output, Critic result, fixture/live labels, and “Send for approval.” |
| `/personas` | Searchable fictional audience-pattern cards with motivations, pain points, preferred formats, and a clear “fictional persona pattern—not an identified person” disclosure. |
| `/calendar` | Four-week plan with each item’s date/week, platform, format, rationale, evidence, and approval status. Every unapproved item is visibly “Awaiting approval.” |
| `/saved` | Search and reopen strategy cards with game, goal, source status, last-updated value, and actions Open, Rename, Duplicate. |
| `/approval` | One content item at a time with its evidence, limitations, Critic feedback, and “Approve this content,” “Request edits,” and “Reject.” Export/scheduling is disabled until approval. |
| `/settings/account` | Profile email and name, password/security controls, connected OAuth providers, notification preferences, accessibility controls, data/privacy controls, “Save changes,” “Sign out,” and “Delete account” with a separate confirmation. |
| `/sign-out/confirm` | “Sign out of GameWiseMatch?” Explain that unsaved edits may be lost; offer “Sign out” and “Stay signed in.” Completion returns to the landing page and clears the authenticated session (developer-side). |
| `/pricing` | Starter, Solo, and Studio tiers from `content/microcopy.json`, each with limits and approval/data terms; say pricing is a proposal pending cost validation. |
| `/help` | Searchable answers for source coverage, synthetic fixtures, low-data fallback, AI-generated content, approval, privacy, and pricing. |
| `/404` | “We can’t find that page.” Offer “Back to dashboard” and “Create a strategy,” with the branded illustration and descriptive alt text. |

### Authentication copy and states

- OAuth buttons: **“Continue with Google”** and **“Continue with Discord.”** Supporting text: “You’ll continue with the provider. GameWiseMatch will receive only the account details you approve.” The actual provider scopes, callback validation, account linking, and session handling are developer-side.
- Invalid credentials: “We couldn’t sign you in with those details. Check your email and password, then try again.” Never reveal if the email is registered.
- Verification expired: “This link has expired. Request a new verification email to continue.”
- Verification invalid/used: “This link can’t be used. Sign in if your email is already confirmed, or request a new link.”
- Reset request: “If an account matches that email, a password-reset link is on its way.”
- Provider cancelled: “Sign-in was cancelled. Try again or use email and password.”
- Network/provider error: “We couldn’t reach the sign-in service. Your form is still here; try again.”
- Existing email at sign-up: use a privacy-safe response: “If this address already has an account, sign in or request a password reset.”
- Password rules must be shown before submission and validated by the authentication service; do not claim client-only validation is account security.

## Step 6b — data source plan

The Research Agent fetches only the fields listed here; the Intake Agent resolves the game/query, and Strategy/Critic consume evidence IDs and limitations. Production requests must be server-side, authenticated with server-held secrets, cached within each source’s terms, and logged with source, fetch time, and status. Never put API secrets in browser code.

### 1. IGDB game metadata API

- **Endpoint/docs:** [IGDB API docs](https://api-docs.igdb.com/#getting-started), `POST https://api.igdb.com/v4/games`.
- **Fields:** `id`, `name`, `summary`, `genres.name`, `platforms.name`, `first_release_date`, `cover.url`. Intake uses `name`/`id` to resolve the requested game; Research uses summary, genre, platform, date, and cover metadata; Strategy uses factual game context; Critic checks that claims agree with these fields.
- **Cautions:** IGDB documents a 4-request/second limit and HTTP 429 handling. Obtain Twitch developer credentials and keep the client secret server-side. The current IGDB docs describe free use as non-commercial; GameWiseMatch’s paid SaaS cannot assume that permission. Obtain a suitable commercial license or disable this source before monetizing. This is an API, not a crawl: robots.txt does not authorize or limit API use; do not fall back to crawling IGDB pages.
- **Sample response:** `data/source-fixtures/igdb-game.json`.
- **Fixture label:** `synthetic fixture`; tests/fallback only, never evidence of a live request.

### 2. YouTube Data API v3 search

- **Endpoint/docs:** [YouTube `search.list`](https://developers.google.com/youtube/v3/docs/search/list) and [API Services Terms](https://developers.google.com/youtube/terms/api-services-terms-of-service).
- **Fields:** `id.videoId`, `snippet.title`, `description`, `channelTitle`, `publishedAt`, and `thumbnails`. Research uses public metadata to find relevant video topics and formats; Strategy may use this to propose a format; Critic verifies the cited video IDs and that the copy does not make unsupported performance claims. Metadata is not audience sentiment, view counts are not guaranteed outcomes, and this plan does not scrape video pages or analyze individual creators.
- **Cautions:** API quota is project-configured and operation costs/limits can change; check the current quota console and request fields deliberately. Follow YouTube API terms/developer policies, including storage, refresh/deletion, attribution, and display rules. robots.txt is not permission for API access and does not replace API terms; do not scrape YouTube HTML as a quota workaround.
- **Sample response:** `data/source-fixtures/youtube-search.json`.
- **Fixture label:** `synthetic fixture`; tests/fallback only, never evidence of a live request.

### 3. Steam public store product page (conditional HTML fetch)

- **Target:** one public `/app/{appid}/` store page at a time; parse only product facts already displayed publicly (name, short description, developer/publisher, genres, platforms, release date, and displayed price). Do not collect reviews, profile details, session-protected content, or personal data.
- **Fields/agents:** Intake uses the app URL/ID to select a title; Research extracts the listed product facts and records the page URL and fetch time; Strategy uses facts to keep proposed content accurate; Critic checks claims against the page snapshot.
- **Cautions:** Steam’s [robots.txt](https://store.steampowered.com/robots.txt) currently disallows some paths, not a blanket grant to crawl all pages. Recheck robots.txt before every crawler release and obey restrictions. No general scraping rate allowance is documented here: use a low request rate, one page per user-triggered run, caching, a descriptive user-agent, and stop on 403/429 or any access objection. Review current [Steam Subscriber Agreement](https://store.steampowered.com/subscriber_agreement/) and applicable site terms with counsel before production; robots permission is not a license to reuse content. Prefer an authorized API or licensed feed if available. Do not scrape if terms, robots, or legal review do not permit it.
- **Sample response:** `data/source-fixtures/steam-store-page.json`. The fixture is a normalized parser output, not a captured live page.
- **Fixture label:** `synthetic fixture`; tests/fallback only, never evidence of a live request.

For all three sources, **shape modeled on public docs; developer must verify against the official docs**. Recheck each source’s current terms, schema, rate limits, and robots rules before production. Fixtures in `data/source-fixtures/`, `data/fixtures/`, `data/examples/`, and the fictional catalog/persona files are test/demo content. A live result must carry actual source metadata and an actual fetch timestamp. If a source is down, say so; offer a separately marked synthetic fixture only in a demo/test path or with the visible label **“Synthetic fixture — not live data.”**

### In-app provenance copy

**Panel title:** Where this data comes from  
**Panel copy:** “When connected, research uses public game metadata, public video metadata, and selected public store-page facts. Each finding shows its source and fetch time. We follow API terms and robots.txt, do not bypass access controls, and do not treat public metadata as proof of audience sentiment. This preview uses synthetic fixtures—not live findings.”  
**Live badge:** “Last updated {date} at {time} UTC” (render only after a successful live fetch).  
**Fixture badge:** “Synthetic fixture · not live.”  
**Unavailable message:** “We couldn’t reach {source}. No live findings were added from it. Retry after the source allows access, continue with the other available live sources, or open a clearly labeled synthetic fixture. We won’t invent findings.”

## Step 8 — email content

These are product email drafts. Actual delivery, expiring single-use links, unsubscribe/notification preferences, and account-state verification are developer-side.

### Email verification

**Subject:** Confirm your GameWiseMatch email  
**Body:**  
Hi,  
Use the button below to confirm this email address for your GameWiseMatch account.  
**Confirm email**  
If you didn’t create this account, you can ignore this message. The link expires for your security.  
— GameWiseMatch  
This is an account-service email; it is not a strategy or research notification.

### Password reset

**Subject:** Reset your GameWiseMatch password  
**Body:**  
Hi,  
We received a request to reset the password for this email address. If you made the request, use the button below to choose a new password.  
**Reset password**  
If you didn’t request a reset, ignore this email; your password has not been changed. The link expires and can be used once.  
— GameWiseMatch

### Welcome

**Subject:** Welcome to GameWiseMatch  
**Body:**  
Hi,  
Welcome to GameWiseMatch. Start with one game, one outcome, and one platform. Follow the six-agent workflow, inspect the evidence and limitations, then approve any content before exporting it.  
**Create your first strategy**  
Examples in the product are labeled synthetic fixtures and are not live research. We’ll never schedule or publish content without your approval.  
— GameWiseMatch

## Step 8b — business reasoning

### Problem and customer

Small game studios and independent publishers need a repeatable way to turn scattered public game and video signals into a useful, platform-specific content plan. Their most painful gap is not a lack of ideas; it is the time and trust cost of finding relevant evidence, translating it into content, and reviewing claims before publication. The initial customer is a small marketing/community team without a dedicated research analyst.

### Customer segments, jobs, workarounds, value

| Segment | Job to be done | Current workaround | Value proposition |
|---|---|---|---|
| Indie studio founder/producer | Explain a game clearly with limited marketing time and budget. | Personal social browsing, spreadsheets, ad hoc drafts, or an occasional freelancer. | “GameWiseMatch turns a focused research question into a cited, reviewable content plan without asking you to trust an untraceable draft.” |
| Community/marketing lead at a small studio | Keep a steady cadence across video and community channels while staying accurate and welcoming. | Separate platform calendars, manual searches, and repeated copy/paste between tools. | “GameWiseMatch connects public evidence, audience-pattern hypotheses, and a four-week calendar in one approval queue.” |
| Boutique game-marketing agency | Produce consistent first-pass research and client-ready content options across multiple games. | Reusable agency templates, manual desk research, and scattered client approvals. | “GameWiseMatch gives your team a traceable starting point and a clear client review step for each game.” |

### Competitive landscape by category

- **Social schedulers:** strong at publishing calendars, collaboration, and channel operations; typically not designed to explain game-specific research evidence behind each idea.
- **Social analytics suites:** strong at owned-channel measurement and reporting; may not combine public game metadata, discovery research, strategy, and human content review in one workflow.
- **Marketing/creative agencies:** strong at judgment, custom research, and execution; can be expensive or slower for teams needing frequent small experiments. GameWiseMatch complements rather than replaces expert review.
- **General-purpose AI writing tools:** strong at fast drafts and broad ideation; often need a user to supply verified context and may not provide source-aware branches or an approval gate.

No market-size, adoption, or growth statistics are asserted. Research questions before investor/course claims: “How many target studios have a recurring content-planning budget?” (survey target studios and review public studio directories); “What do they currently pay for planning/research?” (customer interviews, agency rate cards, procurement pages); “Which existing tools already include evidence-level research and approval?” (official product feature/pricing pages and hands-on trials). Cite dated primary sources if these questions are answered.

### Revenue model and illustrative unit economics

Proposed monthly subscription tiers (not validated pricing): **Starter $0** (3 runs, 1 account); **Solo $19** (20 runs, 1 account); **Studio $59** (60 runs, up to 5 accounts). Human approval is included at every tier. These values match `content/microcopy.json` and are hypotheses, not a market claim.

Example Solo monthly contribution calculation; **every input below is an assumption, not measured data**:

- Assumed subscription revenue: $19/month.
- Assumed payment fee: 3% of revenue + $0.30/transaction = $0.87.
- Assumed average usage: 20 runs/month.
- Assumed variable model/API cost: $0.20/run = $4.00/month.
- Assumed hosting/storage allocation: $1.00/month/account.
- Assumed support allocation: $2.00/month/account.
- Assumed contribution before fixed costs, taxes, and founder salary: $19 − $0.87 − $4 − $1 − $2 = **$11.13/month**.
- Assumed contribution margin: $11.13 ÷ $19 ≈ **58.6%**.

This excludes acquisition cost, churn, discounts, refunds, tax, licenses, and the possibility that commercial data rights raise source costs. Validate actual per-run costs, provider billing, payment fees, support time, and acceptable willingness-to-pay before setting prices or claiming profitability. IGDB’s current docs state non-commercial free usage; paid use requires separate permission or a replacement.

### Go-to-market

Start with 8–12 discovery interviews (target count is a planning assumption) across the three segments; recruit through indie-dev communities and local game-development programs with moderator permission. Run a concierge pilot with one game, one goal, and one channel per studio. Publish a transparent sample strategy using fictional games and synthetic fixtures, then invite studios to test with their own authorized sources. Measure activation and approval quality before paid acquisition. Build partnerships with incubators, game-development educators, and boutique agencies only after a permission-based pilot demonstrates repeat use.

### Top risks and mitigations

| Risk | Mitigation |
|---|---|
| API, copyright, or scraping terms prohibit intended commercial use. | Verify source terms and licenses before launch; obtain commercial rights or remove the source; never treat robots.txt alone as permission. |
| Sparse/biased public data leads to false audience claims. | Show source and coverage, distinguish facts from hypotheses, branch to low-data, and require human approval. |
| Models produce invented evidence or unsupported claims. | Evidence IDs, schema validation, Critic checks, explicit source-unavailable states, and no export before approval. |
| Customer data or credentials are exposed. | Server-side secrets, least-privilege auth, secure session storage, retention/deletion controls, and security review before launch. |
| Customers do not repeat use or will not pay. | Interview before building paid acquisition; measure repeated strategy use and willingness-to-pay; keep pricing labeled as a hypothesis. |

### Success metrics

- First-strategy completion rate and time from sign-up to first saved strategy.
- Share of factual content claims with a valid source ID and timestamp.
- Source-fetch success/failure and rate-limit handling by provider.
- Clarification rate for vague requests and completion after clarification.
- Critic revision rate, human approval/rejection/request-edit rates, and export only after approval.
- Week-4 retained teams and repeat runs per active workspace.
- Support incidents for data provenance, auth, deletion, and accessibility.
- Paid conversion and contribution per account once real billing/cost data exists.

### Three-phase roadmap

1. **Validate (course prototype):** clickable flows, fictional fixtures, user interviews, verify legal/source terms, and test the five visible branches.
2. **Build a safe pilot:** Next.js pages, real authentication, server-side connectors for sources with permission, provenance storage, approval audit trail, and limited studio pilot.
3. **Operate and scale carefully:** production monitoring, accessibility/security review, validated pricing, source redundancy/licensing, team collaboration, and only then broader deployment.

### One-page idea document

- **Problem:** Small game teams spend too much time searching for useful content angles and too little time validating evidence and reviewing drafts.
- **Name:** GameWiseMatch — “Find the right story for your game.”
- **Logo/palette:** Use the original conversation-card/game-control mark in `public/brand/logo.svg`. Navy `#102A43` anchors trust, teal `#006D77` marks action, warm yellow `#F6C453` highlights insight, and a clean near-white canvas keeps research readable. Manrope plus Atkinson Hyperlegible support an editorial but accessible voice.
- **Solution:** A visible six-agent workflow gathers permitted public game/video/store facts, builds audience-pattern hypotheses and content ideas, then routes every item through human approval.
- **Why valuable:** A small team sees the source, limitation, reasoning, revision history, and approval state beside each suggestion instead of receiving an opaque list of generated posts.
- **Research that still needs sources:** Segment size, willingness-to-pay, competitor feature comparison, commercial data licensing, API cost/quota, and retention. Use interviews, official provider terms/docs, current official pricing pages, and dated product trials; do not insert unsourced market numbers.

### Six-slide deck content

1. **Problem:** Game teams juggle scattered research, channel calendars, and repeated review; show the founder/marketing lead pain and the cost of unsupported claims (no unsourced market stats).
2. **Solution and technologies:** GameWiseMatch + Next.js UI (planned), server-side API/page fetches (planned, permission-dependent), source/evidence records, six visible agents, Critic revision loop, and human approval.
3. **Business model:** Proposed Starter/Solo/Studio subscriptions; show the explicitly assumed Solo unit-economics example and state that source rights and actual usage costs remain unvalidated.
4. **Impact:** Less manual context switching, clearer evidence, fewer unsupported claims, and respectful content review; measure time-to-first-plan, source coverage, and approval outcomes instead of promising reach or sales.
5. **How it was built:** diagram: `User request → Intake → Research ↔ source/fallback branches → Persona → Strategy → Writer → Critic ↺ Writer (max 2 revisions) → Human approval → export`. Label API connectors/auth as developer-side until implemented. The five branch cards are normal data, Critic revision, low data, clarification, and source unavailable/rate-limited.
6. **Roadmap:** Validate (prototype/interviews/rights); Build pilot (auth/connectors/provenance/approval); Operate (metrics/security/accessibility/pricing validation).

### Timed 2–3 minute demo script (2:30 target)

- **0:00–0:20 — Landing:** “GameWiseMatch helps a small game team turn permitted public signals into a plan they can inspect. This prototype’s records are synthetic fixtures, not live research.”
- **0:20–0:40 — First request:** Sign up, confirm the inbox state, then enter “Iron Orchard; explain how a gear redirect changes a mission; Twitch.” Point out that the live account flow is developer-side in this prototype.
- **0:40–1:05 — Agents and evidence:** Walk Intake → Research → Persona → Strategy → Writer → Critic. Show the source field, timestamp location, and the synthetic fixture label.
- **1:05–1:30 — Conditional Critic branch:** Open the first Iron Orchard draft with “perfect build” and “guaranteed win.” The Critic flags unsupported universal claims and low persona fit, then routes a revision note back to Writer. Show the revised title “One Gear Redirect, One Route Change.” Say the loop is capped at two revisions.
- **1:30–1:55 — Approval:** Show the evidence IDs, Critic pass, and the “Approve this content / Request edits / Reject” controls. Click approval; explain export remains locked until a human action. In a true demo build, this click must persist an audit event.
- **1:55–2:15 — Other branches:** Briefly show “Make it better on all platforms” triggering the single clarification question, and a source 429 leading to the unavailable message without invented findings.
- **2:15–2:30 — Close:** “The next step is a permission-checked live connector and deployed Next.js app. We’ll measure source coverage, approval quality, and repeat use before making performance claims.”

## Step 9 — click-through prototype flows

Open `design/click-through-prototype.html` in a browser. Use the “Choose a screen” menu or in-screen links. The prototype includes complete copy on each route and four end-to-end paths:

1. **First-time user:** Landing → Sign up → Check your inbox → Email verified → First strategy → six-agent progress → Results → Approval.
2. **Returning user:** Sign in → Dashboard → Approval queue → Approve → Export-ready state → Account settings → Sign-out confirmation.
3. **Failed source recovery:** Failed Steam fetch → source-unavailable explanation → retry/continue with other available live sources or explicitly open a synthetic fixture → results with provenance.
4. **Vague request:** New strategy → “Make it better on all platforms.” → one clarifying question → user supplies game, outcome, and platform → continue to the first strategy.

The prototype does not submit credentials, call APIs, send emails, or persist approval. Those behaviors require the developer-side implementation listed in the audit.

## Final audit

“Developer-side” means this repository contains a product specification or visual state, but completing the requirement depends on implementation, credentials, permissions, or deployment work. “Pass” is limited to the artifact that can be demonstrated here; it does not imply a deployed app.

| Course requirement | Result | Evidence / remaining work |
|---|---|---|
| 1. Authentication: real sign-up/sign-in screens with complete content | **Developer-side** | Screen content and states are specified and represented in the prototype. Real auth, sessions, OAuth, reset/verification links, and secure account storage are not implemented. |
| 2. Deployed Next.js UI: every page fully written | **Developer-side** | Page inventory and complete click-through copy exist; no Next.js source or deployment config exists in this repository. |
| 3. Agentic workflow: six agents and five branches visible | **Pass (prototype/spec only)** | Six named agents and five fixture-backed branch paths are shown/documented; actual autonomous orchestration is not implemented. |
| 4. External data: fetch API or scrape public pages; fixtures only test/fallback | **Developer-side** | Three source plans and synthetic fixtures are present. No live fetch/scraper exists; source terms, commercial rights, and credentials must be resolved. |
| 5. Business reasoning: problem, customer, value, revenue logic | **Pass (course draft)** | Problem, three segments, category landscape, assumption-labeled pricing/unit economics, GTM, risks, metrics, and roadmap are documented. Validate assumptions with research. |
| 6. Professional polish: complete usable branded experience | **Pass (design artifact only)** | Existing brand/icons, accessible palette guidance, full screen copy, and a responsive click-through prototype are included. Production usability, image rendering, accessibility testing, and deployment remain developer-side. |
| App must #1 — complete, branded screens including account states | **Pass (prototype only)** | Click-through design includes auth, errors, account settings, and sign-out; production behavior is developer-side. |
| App must #2 — six visible agents and five conditional branches | **Pass (prototype/spec only)** | Branches are named and mapped to existing fixture cases; executing an agent graph is developer-side. |
| App must #3 — live sources with provenance; fixtures never shown as live | **Developer-side** | Live connectors do not exist. Source plans and synthetic-fixture labels are added; runtime provenance enforcement is developer-side. |
| App must #4 — human approval before export/scheduling | **Developer-side** | UI copy and prototype gating are specified; persistent authorization enforcement and audit logging must be implemented server-side. |

The four app-must rows are an explicit interpretation of the requirements visible in this addendum and repository. If the original four bullets differ, replace these row labels before submission.
