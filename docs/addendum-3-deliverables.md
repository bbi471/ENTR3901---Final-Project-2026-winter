# Addendum 3 — catalog filters, feedback triage, and account states

## Status and data boundary

This addendum extends the earlier 12-game demo catalog to 48 fictional games across the 32 required game types. `data/games.json`, `data/taxonomy.json`, `data/feedback.json`, and `data/feedback-hard-cases.json` are synthetic fixtures. They are for tests and explicitly labeled demonstrations only; none is live research, real customer feedback, or verified store metadata. The feedback timestamps are invented fixture dates.

The package is a product/design specification, not a deployed application. Authentication, live data fetching, classifier inference, persistence, email delivery, and deployment remain developer-side.

## A — wide game catalog and taxonomy

Every game record includes:

```text
id, data_label, synthetic, title, primary_type, secondary_types,
platforms, modes, player_count, art_style, price_tier, age_rating,
release_year, release_date, playtime_hours, languages,
accessibility_features, monetization, price, user_rating, rating_count,
developers, keywords, genres, descriptions, key_features
```

`primary_type` is one required type; `secondary_types` contains zero to three additional types. The 48 records cover every required type, with each type appearing on at least two catalog records. `taxonomy.json` defines the six parent type groups and the allowed values or value ranges for every filter facet, including facets whose values are sourced from the catalog (`developers`, `genres`, and `game_ids`).

| Type group | Child types |
|---|---|
| Action and combat | action, first-person shooter, third-person shooter, battle royale, MOBA, fighting, soulslike |
| Adventure and story | adventure, RPG, JRPG, visual novel, narrative exploration, horror |
| Exploration and progression | roguelike, metroidvania, platformer, survival-crafting, open-world sandbox, farming/life sim, deckbuilder, idle/incremental |
| Strategy and management | real-time strategy, 4X, turn-based tactics, city builder |
| Competition and social | racing, sports, rhythm, party/co-op, MMO |
| Puzzle and immersive | puzzle, VR |

Ratings, prices, release dates, age ratings, developers, supported platforms, playtimes, and accessibility claims are fictional. The UI must say “Synthetic fixture · not live”; never imply that these are current listings or official classifications.

## B — game filter panel

### Panel text and controls

**Title:** Find games to research  
**Intro:** “Filter 48 fictional games across 32 types. These are synthetic fixture records, not current store listings.”  
**Search help:** “Describe a game or combination of filters. Review the parsed chips before applying them; we’ll ask instead of guessing when a request is ambiguous.”

| Label | Helper text | Validation message |
|---|---|---|
| Release year or decade | “Choose a year range or a decade, not both. Years use the catalog’s fictional release date.” | “Enter four-digit years from 1970–2035.” · “Start year must be on or before end year.” · “Choose either a year range or a decade.” |
| Minimum rating | “Catalog rating scale: 0–10. Fixture values are fictional.” | “Enter a number from 0 to 10.” |
| Minimum rating count | “Minimum number of catalog ratings; fixture counts are fictional.” | “Enter a whole number greater than or equal to 0.” |
| Playtime range (hours) | “Filter by the catalog’s playtime estimate.” | “Hours cannot be negative.” · “Minimum playtime must not exceed maximum.” |
| Age rating | “Select one or more fictional demo values. Verify official ratings before use.” | “Choose a listed value: E, E10+, T, or M.” |
| Language | “Match a language listed in the game record.” | “Choose a language from the available catalog values.” |
| Platform | “Choose one or more supported platforms.” | “Choose at least one listed platform or clear the filter.” |
| Developer | “Search developer names in this fictional catalog.” | “Choose a listed developer or clear the filter.” |
| Game type | “Select primary or secondary types. AND requires every selected type; OR matches any selected type.” | “Choose AND or OR.” · “Select at least one type or clear the filter.” |
| Mode | “Single-player, co-op, PvP, or MMO modes listed in the record.” | “Choose a listed mode or clear the filter.” |
| Player count | “Use the catalog’s stated player-count band.” | “Choose a listed player-count band.” |
| Art style | “Select a style listed for the game.” | “Choose a listed art style or clear the filter.” |
| Price tier and monetization | “Price tier and monetization model are separate catalog fields.” | “Choose a listed tier or model.” |
| Accessibility features | “Match listed features only; an empty list is not proof that a game is inaccessible.” | “Choose a listed feature or clear the filter.” |
| Maximum price (USD) | “Uses the fictional catalog price; free-to-play items may still have optional purchases.” | “Enter a price greater than or equal to $0.” |

**Type combination control:** “OR · match any selected type” / “AND · require every selected type.”  
**Filter chip examples:** `Type: co-op` · `Platform: PC` · `Rating ≥ 7.5 / 10` · `Rating count ≥ 50` · `Playtime: 10–30 h` · `Age: E10+ OR T` · `Language: English` · `Developer: Bracken Bell Studio` · `Accessibility: captions`  
**Actions:** “Apply filters,” “Save this search,” and “Clear all.”  
**Empty state:** “No fixture games match those filters. Remove one type, widen the year or playtime range, lower the minimum rating or rating count, or clear all filters.”  
**Cached-data badges:** “Last updated {date} at {time} UTC · cached.” After a successful refresh, show “Data refreshed from {source} at {time} UTC.” On fixture results show “Synthetic fixture · not live · no refresh time.”

### Eight saved presets

1. **Co-op with strong accessibility options** — mode `co-op`; accessibility feature `captions` OR `remappable controls`; platform any.
2. **Short-session puzzle picks** — primary type `puzzle`; playtime ≤12 hours; single-player.
3. **Accessible PC adventures** — type `adventure`; platform `PC`; accessibility `subtitles` OR `text scaling`.
4. **Family-friendly language options** — age `E` OR `E10+`; language `English`; modes any.
5. **Tactical games with proven catalog volume** — type `turn-based tactics` OR `4X`; rating ≥7; rating count ≥50.
6. **Free-to-play on mobile** — monetization `free-to-play`; platform `Mobile`; price ≤$0.
7. **Big-screen story night** — type `visual novel` OR `narrative exploration`; platform `Console`; mode `single-player`.
8. **Recent competitive games** — type `MOBA` OR `battle royale`; mode `PvP`; release year ≥2024.

Preset names are convenience labels, not claims about quality or suitability. Applying one shows its chips before results load.

### Fifteen natural-language searches and parsed chips

These are sample parses, not promises of perfect natural-language understanding. Chips remain editable before application.

| Search | Parsed chips |
|---|---|
| “Co-op adventure games on PC and Console for small groups” | `Type: adventure` · `Mode: co-op` · `Platform: PC AND Console` · `Player count: 1–4` |
| “PC soulslikes released from 2024 onward” | `Type: soulslike` · `Platform: PC` · `Release year: 2024–2026` |
| “Single-player puzzle games under 12 hours” | `Type: puzzle` · `Mode: single-player` · `Playtime ≤12 h` |
| “E10+ farming games with English and French” | `Type: farming/life sim` · `Age: E10+` · `Languages: English AND French` |
| “Free-to-play battle royale on console” | `Type: battle royale` · `Monetization: free-to-play` · `Platform: Console` |
| “Party co-op with captions or remappable controls” | `Type: party/co-op` · `Mode: co-op` · `Accessibility: captions OR remappable controls` |
| “VR exploration with reduce motion” | `Type: VR OR narrative exploration` · `Platform: VR headset` · `Accessibility: reduce motion` |
| “Subscription MMOs rated at least 7.5” | `Type: MMO` · `Monetization: subscription` · `Rating ≥7.5` |
| “Turn-based tactics or 4X games by Copper Finch Games” | `Type: turn-based tactics OR 4X` · `Developer: Copper Finch Games` |
| “M-rated horror games on PC” | `Type: horror` · `Age: M` · `Platform: PC` |
| “Racing and sports games on Handheld PC” | `Type: racing OR sports` · `Platform: Handheld PC` |
| “English or Japanese visual novels” | `Type: visual novel` · `Language: English OR Japanese` |
| “Games between 20 and 40 hours, rated at least 7” | `Playtime: 20–40 h` · `Rating ≥7` |
| “Games by Bracken Bell Studio or Pocket Fern Collective, from 2023 to 2025” | `Developer: Bracken Bell Studio OR Pocket Fern Collective` · `Release year: 2023–2025` |
| “Zero-cost mobile idle games rated E” | `Type: idle/incremental` · `Price ≤$0` · `Platform: Mobile` · `Age: E` |

If a phrase cannot be represented by listed catalog values, show the parsed chips and ask which interpretation the user wants; do not silently broaden the search.

## C — feedback classification and insights

### Fixture and category mix

`data/feedback.json` contains exactly 500 synthetic records across 48 game IDs and all 32 game types through their linked catalog records. Every record has `id`, `game_id`, `source`, `text`, `language`, `helpful_votes`, `timestamp`, `platform`, `synthetic: true`, `gold_label`, `secondary_label` (or `null`), `topic`, and `sentiment`. Source values are explicitly prefixed `synthetic_`. The label counts are comment 125, question 75, suggestion 100, complaint 110, and critic 90. Exactly 50 records (10%) carry a secondary label to exercise mixed/ambiguous handling. The 25 curated hard cases and one-line rationales are in `data/feedback-hard-cases.json`.

The fixture includes short texts, sarcasm, mixed-language comments, spam, and deliberate ambiguity. Gold labels exist for evaluating a future classifier; no accuracy or model-performance claim is made here.

### Category chips and tooltips

Always show an icon and the text label; color is never the only cue. Counts below are fixture counts and must be recomputed from live data in a deployed dashboard.

| Chip | Tooltip definition |
|---|---|
| `🗨 Comment · 125` | “An observation or reaction with no request and no problem.” |
| `? Question · 75` | “Asks for information or help.” |
| `💡 Suggestion · 100` | “Proposes a change, feature or improvement.” |
| `⚠ Complaint · 110` | “Reports a concrete problem the author experienced (bug, crash, price, server, monetization).” |
| `✎ Critic · 90` | “A reasoned judgment of quality or design (story, balance, pacing), positive or negative, not tied to a personal problem.” |

### Feedback list, detail drawer, and filters

**Page title:** Understand player feedback  
**Fixture badge:** “Synthetic fixture · not live · 500 items.”  
**List helper:** “Categories are working labels, not a verdict about the person who wrote the text. Review low-confidence or mixed items before acting.”

The detail drawer shows:

- The original text, source label, game, language, date, platform, and helpful-vote count.
- A category chip with icon and text, plus a confidence meter. A low-confidence result is labeled “Human review needed.” A score is an item-level model output only; it is not classifier accuracy.
- **Why this label:** a short quote copied exactly from the source text, never an invented rationale.
- **Correction control:** “Wrong label? Fix it” with the five category names and “Save correction.”
- If `secondary_label` is present, show “Possible mixed feedback · review both labels.”

**Filters:** Category; sentiment; topic; game; platform; date range; helpful votes.  
**No results:** “No feedback matches these filters. Clear one or more filters to see more fixture records.”  
**Counts and chart captions must identify whether they use primary labels only or include secondary labels.** The charts below count primary `gold_label` only.

### Five next-step examples

| Category | Example output |
|---|---|
| Question | **Draft answer:** “Open Settings → Controls to review the available bindings; this answer needs confirmation against the current game build.” **FAQ candidate:** “How do I change controls in Iron Orchard?” |
| Complaint | **Issue summary:** “Player reports a crash while loading.” **Severity:** “Needs triage; severity unverified.” **Response draft:** “Thanks for reporting this. Please share the platform and approximate time through the studio’s support channel; don’t post account details here.” |
| Suggestion | **Idea card:** “Add an optional tutorial for control timing.” **Effort:** “Estimate: medium.” **Impact:** “Estimate: medium; validate with players.” |
| Critic | **Critique summary:** “Repeated encounter openings may make the late boss predictable.” **Content angle:** “Show how the encounter changes across attempts, without claiming a balance defect.” |
| Comment | **Engagement idea:** “Ask which map detail players noticed first; keep the prompt optional and spoiler-safe.” |

These are draft outputs. The complaint example does not claim that a bug is confirmed; suggestion effort and impact are estimates.

**Low-confidence queue example:** `fb019` asks “¿Dónde cambio el idioma? I am stuck on this menu.” It has a primary question label and secondary complaint label in the gold fixture. Show “Low confidence · human review needed,” preserve both interpretations, and do not auto-create an issue or send a response.

### Step 7b — feedback dashboard charts

The chart data below are derived from the 500-record fixture. They count primary labels only and describe patterns, not causes.

#### Chart 1 — Category mix by game-type group

| Game-type group | Comment | Question | Suggestion | Complaint | Critic | Total |
|---|---:|---:|---:|---:|---:|---:|
| Action and combat | 32 | 17 | 35 | 31 | 19 | 134 |
| Adventure and story | 20 | 15 | 17 | 27 | 14 | 93 |
| Exploration and progression | 27 | 16 | 25 | 22 | 27 | 117 |
| Strategy and management | 22 | 16 | 12 | 15 | 17 | 82 |
| Competition and social | 19 | 5 | 8 | 11 | 10 | 53 |
| Puzzle and immersive | 5 | 6 | 3 | 4 | 3 | 21 |

**What it shows:** The synthetic category mix differs across the six broad game-type groups, with 134 items in Action and combat and 21 in Puzzle and immersive.  
**Why it matters:** Compare which kinds of feedback appear around each content area, then inspect the underlying texts before choosing a strategy.

#### Chart 2 — Top complaint topics

| Topic | Primary complaints |
|---|---:|
| Content | 22 |
| Performance | 20 |
| Accessibility | 20 |
| Pricing | 19 |
| Multiplayer | 15 |
| Community | 14 |

**What it shows:** Content, performance, accessibility, and pricing are the most frequent primary complaint topics in this fixture.  
**Why it matters:** These topics can guide a human review queue and content calendar, but counts alone do not confirm defects or explain why they occurred.

#### Chart 3 — Question topics that could become FAQ videos

| Topic | Primary questions |
|---|---:|
| Pricing | 19 |
| Multiplayer | 18 |
| Gameplay | 13 |
| Accessibility | 12 |
| Story | 12 |
| Performance | 1 |

**What it shows:** Pricing and multiplayer questions are the largest FAQ candidates in these synthetic records.  
**Why it matters:** A team could draft short answers or FAQ videos for review, then verify every answer against current product information.

#### Chart 4 — Suggestion themes

| Topic | Primary suggestions |
|---|---:|
| Gameplay | 31 |
| Accessibility | 25 |
| Community | 25 |
| Content | 19 |

**What it shows:** Gameplay, accessibility, and community are the most frequent primary suggestion themes in the fixture.  
**Why it matters:** These counts can help organize idea review, while effort, impact, and user demand still require human validation.

### Four evidence-led audience segments

These segments are organized around game preference and fixture satisfaction, not demographic personas or real audience identities. Evidence comes from the separate 300-row synthetic review CSV. Each explanation is a possible interpretation, not a confirmed cause.

| Segment | Evidence from 50 fixture reviews | Possible explanation to investigate |
|---|---|---|
| **Higher satisfaction — restoration/exploration watchers (Mosslight Harbor)** | Average rating **4.02/5**; recommended share **76%**; mean polarity **0.335** across 50 reviews. | The catalog describes restoration and relaxed exploration; test whether visible progress is a useful content angle without claiming it caused ratings. |
| **Higher satisfaction — deckbuilding planners (Sproutbound)** | Average rating **3.86/5**; recommended share **74%**; mean polarity **0.353** across 50 reviews. | The catalog describes farming and deckbuilding; investigate whether showing a clear run/plan resonates with viewers. |
| **Lower satisfaction — rhythm timing explorers (Velvet Circuit)** | Average rating **3.32/5**; recommended share **58%**; mean polarity **0.136** across 50 reviews. | Tempo and visual cues are catalog features; inspect actual feedback before assuming timing or readability explains the lower fixture average. |
| **Lower satisfaction — co-op coordination seekers (Hollow Relay)** | Average rating **3.02/5**; recommended share **52%**; mean polarity **0.025** across 50 reviews. | The catalog describes shared coordination; ask players about their experience before proposing any product or community change. |

### Data-informed recommendations

All counts are fixture values. Possible explanations are hypotheses, never confirmed causes.

**Marketing**

1. Draft a verified pricing explainer and a multiplayer setup FAQ, reflecting the 19 pricing and 18 multiplayer questions; test usefulness with real, permissioned feedback.
2. Prepare spoiler-safe clips showing distinct story or progression choices; the Adventure and story and Exploration and progression groups contain 20 and 27 primary comments respectively, but those counts do not prove demand.
3. Create an accessibility-options walkthrough only after checking the actual game build; the fixture contains 20 accessibility complaints and 12 questions.

**Product**

1. Triage the 20 performance and 20 accessibility complaints by game, platform, date, and source text before prioritizing work.
2. Review pricing and multiplayer questions for missing help content; verify answers against current builds and policies.
3. Keep secondary labels and low-confidence items in human review; do not automatically file bugs or infer root causes from category counts.

**Community**

1. Draft an optional question prompt about preferred control and accessibility options; make no claim that the fixture represents a real community.
2. Offer a verified multiplayer FAQ candidate and let a community manager approve its answer before posting.
3. Respond to complaints with acknowledgment and a safe support route; never request account credentials or other sensitive information in a public thread.

## D — email sign-up states and account emails

Actual email delivery, link signing, rate limits, account lookup, and secure authentication are developer-side. Use privacy-safe account responses where possible; do not expose whether an address exists to an unauthenticated observer.

### Sign-up and verification states

| State | User-facing copy and action |
|---|---|
| Success / check inbox | **“Check your inbox.”** “If this address can receive email, you’ll get a verification link to finish creating your account.” Button: **“Resend email”**. Cooldown: **“Resend available in 60 seconds.”** |
| Invalid email | **“Enter a valid email address, such as name@studio.example.”** Keep the form values and focus the email field. |
| Email already registered | Privacy-safe state: **“We couldn’t create an account with this address. If you already have an account, sign in or reset your password.”** Actions: **“Sign in”** and **“Reset password.”** |
| Password rules | **“Use at least 12 characters. Avoid a password you use elsewhere.”** Inline invalid message: **“Use at least 12 characters.”** |
| Expired link | **“This link has expired. Request a new verification email to continue.”** Actions: **“Send a new verification link”** and **“Sign in.”** |
| Link opened on a different device | **“This link was opened on a different device or browser. For your security, open it on the device where you started sign-up, or request a new link.”** Actions: **“Send a new link”** and **“Return to sign in.”** |
| Confirmed successfully | **“Email confirmed. Your account is ready.”** Action: **“Start your first strategy.”** |
| Signing in before confirming | **“Please confirm your email before signing in. Check your inbox or request a new link.”** Action: **“Resend verification email.”** |
| Too many emails sent | **“Too many emails have been sent. Wait a little while before requesting another link.”** If the provider supplies a retry time, show that actual time; do not invent a successful send. |
| Generic failure | **“We couldn’t complete that request. Your information is still here; try again. If the problem continues, contact support.”** Do not display provider internals or silently route to a success state. |

Use the same neutral reset-request response for existing and unknown addresses: **“If an account matches that email, a password-reset link is on its way.”**

### Confirmation email

**Subject:** Confirm your GameWiseMatch email

Hi,

Use the button below to confirm this email address for your GameWiseMatch account.

**Confirm email:** `{{ .ConfirmationURL }}`

If you didn’t create this account, you can ignore this message. The link expires for your security.

— GameWiseMatch

### Password-reset email

**Subject:** Reset your GameWiseMatch password

Hi,

We received a request to reset the password for this email address. If you made the request, use the button below to choose a new password.

**Reset password:** `{{ .ConfirmationURL }}`

If you didn’t request a reset, ignore this email; your password has not been changed. The link expires and can be used once.

— GameWiseMatch

### Welcome email

**Subject:** Welcome to GameWiseMatch

Hi,

Welcome to GameWiseMatch. Start with one game, one outcome, and one platform. Follow the six-agent workflow, inspect the evidence and limitations, then approve any content before exporting it.

**Create your first strategy:** `{{ .SiteURL }}`

Examples in the product are labeled synthetic fixtures and are not live research. We’ll never schedule or publish content without your approval.

— GameWiseMatch

## Addendum 3 final audit

| Requirement | Result | Evidence / developer-side work |
|---|---|---|
| A. Wide game catalog | **Pass (synthetic fixture)** | 48 fictional records; all 32 requested types occur on at least two games; all required fields are populated; `taxonomy.json` lists type groups and allowed filter values. |
| B. Filter panel and searches | **Pass (spec and prototype)** | Labels, helpers, validation, chips, clear/empty states, eight saved presets, and 15 parsed searches are documented. Functional filtering and natural-language parsing are developer-side. |
| C. Feedback classification | **Pass (synthetic fixture/spec)** | 500 records, exact requested category mix, 50 secondary labels, 25 explained hard cases, all 48 game IDs, all 32 types reachable through catalog joins, required categories/tooltips, filters, drawer, next steps, low-confidence queue example, and four dashboard captions are present. Classifier inference, calibration, correction persistence, and live dashboards are developer-side. |
| D. Email sign-up content | **Pass (copy/prototype)** | All requested states plus verification, password-reset, and welcome email templates are included. Authentication, account enumeration protections, rate limiting, link validation, and actual email delivery are developer-side. |
| Every game type appears in feedback | **Pass (fixture join)** | Every feedback `game_id` exists in the 48-game catalog; joining each record to its primary and secondary types yields fixture records for all 32 types. Each type is linked to 20 or 21 feedback items. |
| Real, deployed product behavior | **Developer-side** | This repository contains no Next.js implementation, live connector, production classifier, authentication backend, email service, database, or deployment configuration. Synthetic fixtures never qualify as live data. |

