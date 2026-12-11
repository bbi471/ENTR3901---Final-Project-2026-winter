# Addendum 2 — agent triage, analytics, and game discovery

## Status and data boundary

All records in this addendum are fictional and synthetic. `data/synthetic_reviews.csv` contains exactly 300 data rows and the requested ten columns; `data/review-fixture-metadata.json` declares its fixture status and explains the synthetic week grouping. The game catalog in `data/games.json` is also labeled `synthetic fixture`. Nothing here is live game-review data, model performance, or customer research.

The existing repository is a design/data package, not a deployed application. Live authentication, authorized connectors, persistence, model training, and email delivery are developer-side work. The sample values below are computed from the checked-in fixtures; do not present them as market facts or live observations.

The original six-game review set and 12-game discovery set in this addendum are focused examples. Addendum 3 expands the discovery catalog to 48 synthetic games across 32 types; see [`addendum-3-deliverables.md`](./addendum-3-deliverables.md) and `data/games.json` for the current catalog.

## A — agent triage, safety, and approval

### Intake decision

The Intake Agent returns `intent`, `title`, `summary`, `goal`, `platform`, `priority`, `action`, `confidence`, `needs_clarification`, and `clarification_question`. The title is a concise workspace label; the summary is a user-readable statement of the request and its current status.

Example normal decision:

```json
{
  "intent": "strategy",
  "title": "Mosslight Harbor restoration strategy",
  "summary": "Introduce Mosslight Harbor to cozy-game players through restoration and exploration content.",
  "goal": "Introduce Mosslight Harbor to cozy-game players through restoration and exploration content.",
  "platform": "youtube",
  "priority": "medium",
  "action": "normal",
  "confidence": 0.91,
  "needs_clarification": false,
  "clarification_question": ""
}
```

The vague-request fixture instead returns title **“Clarify game-content request”**, summary **“The request does not identify a game or outcome; ask one question before research.”**, confidence `0.24`, `needs_clarification: true`, and asks: **“Which game or niche and what outcome should this strategy focus on?”** Confidence is a routing signal, not a calibrated probability. Existing example decisions were extended with title and summary.

### Step 8c — user-facing ethics and safety copy

1. **Hallucination — “Grounded in” panel**  
   **Heading:** Grounded in  
   **Copy:** “See the source behind every recommendation. Each item lists its evidence, source, and fetch time. If evidence is missing or a source is unavailable, we’ll say so instead of filling the gap with invented findings. Synthetic fixtures are labeled and are never live evidence.”  
   **Example row:** “Game feature — `data/games.json`, g01 — synthetic fixture, not live.” Live UI must substitute the actual source record and timestamp.

2. **Wrong classification — confidence and correction**  
   **Meter:** “Intake confidence: 24% · Low”  
   **Helper:** “This score helps decide whether we should ask a question; it is not a probability that our interpretation is correct.”  
   **Button:** “Not what I meant”  
   **Follow-up:** “Which game or niche and what outcome should this strategy focus on?”  
   **Behavior:** Pause Research until corrected; retain the user’s original wording.

3. **Over-automation — approval gate**  
   **Copy:** “Nothing posts, schedules, exports, or sends until you approve it. Agent review is not your approval.”  
   **Pending state:** “Awaiting your review — nothing has been sent.”  
   **Button labels:** “Approve this content,” “Request edits,” and “Reject.” A separate explicit send/export action follows approval.

4. **Privacy — public data and account boundary**  
   **Copy:** “GameWiseMatch uses public data only when the source permits it. We do not collect or analyze personal details from public reviews or community posts. The only personal data we store is the account information you provide and need to use your workspace. This synthetic demo includes fictional reviewer ages for chart testing; real reviewer ages and profiles are not collected.”  
   **Implementation note:** Keep API secrets server-side. The privacy statement must be reviewed against actual authentication, telemetry, retention, processors, and deletion behavior before launch.

### Approval queue states

| State | User-facing status | Allowed transition |
|---|---|---|
| `pending` | “Awaiting your review” | Reviewer chooses `approved` or `rejected`. |
| `approved` | “Approved — ready for your next action” | A person may explicitly export/send; success changes state to `sent`. |
| `rejected` | “Rejected — not sent” | Remains out of export/sending; user may create a new revision. |
| `sent` | “Sent” | Set only after an explicitly approved send/export succeeds and its result is recorded. |

Never transition `pending` directly to `sent`. A failed send remains approved and shows a retry/error state; it must not appear successfully sent.

### Weekly strategy digest email (approval required)

**Draft subject:** Your GameWiseMatch weekly strategy digest — {week of date}  
**Pre-send screen:** “Review this digest before it is sent.” Actions: **Approve and send**, **Edit digest**, **Reject draft**. No scheduled or automatic send occurs without approval.

**Email body:**

> Hi {name},  
>   
> Here is the strategy activity for {workspace} for the week of {date range}.  
>   
> **Strategy:** {strategy title}  
> **Current status:** {pending / approved / rejected / sent}  
> **What changed:** {approved summary of revisions or “No changes this week”}  
> **Evidence:** {source names and links, with fetch times}  
> **Limitations:** {unavailable sources, low-data notes, or “No additional limitations recorded”}  
>   
> {pending_count} items are waiting for your review. Nothing is published or exported until you approve each item.  
>   
> **Open approval queue**  
>   
> This digest was approved by {approver} before sending. Manage digest preferences in Account settings.  
> — GameWiseMatch

The digest itself must remain a draft until a user approves it. Source links must be real and permitted; never insert synthetic fixture rows into a live digest without the visible “Synthetic fixture — not live” label.

### Challenge and solution reflection (150 words)

> Building this app is not just a generation problem. Intake may misunderstand a vague request, research may fail to reach a source, and a writer may turn incomplete evidence into confident but false advice. Our solution makes risks visible: intake returns a title, summary, confidence, and correction path; research attaches a “Grounded in” list to every recommendation; the Critic can send weak drafts back for revision; and a person must approve any content or digest before it is sent. The analytics dashboard labels its 300 review records as synthetic, highlights deliberate sentiment-rating mismatches, and treats trends as prompts for investigation rather than proof of causes. Privacy is bounded to permitted public sources and the customer’s own account. This approach trades effortless automation for traceability and control. The prototype demonstrates the decisions and copy; real authentication, source permissions, privacy enforcement, and delivery controls require careful implementation and independent formal legal review.

## B — review analytics and dashboard

### Synthetic review CSV

File: [`data/synthetic_reviews.csv`](../data/synthetic_reviews.csv). Header and order are exactly:

```text
game_id,reviewer_age,title,review_text,rating,recommended,helpful_votes,genre,platform,sentiment_polarity
```

There are 300 data rows: 50 each for g01–g06. `rating` is integer 1–5, `recommended` is 0/1, and sentiment polarity is between -1 and 1. Exactly 15 records (5%) deliberately contradict rating direction: a 4–5 rating with negative polarity or a 1–2 rating with positive polarity. Their text marks the cases as sarcasm or review-bombing-style fixtures. The data are generated fiction, not reviews written by real people.

The CSV intentionally has no timestamp column because the requested schema does not include one. For the required topic-trend chart only, `review-fixture-metadata.json` groups successive 60-record blocks into five synthetic reporting weeks. This artificial ordering must never be shown as an observed live trend or calendar date.

### Step 7b — insights dashboard chart data and captions

Every chart carries the page badge **“Synthetic fixture · not live data”**. All figures below are calculated from the CSV.

#### Chart 1 — Average rating by genre

| Genre | Average rating | Reviews |
|---|---:|---:|
| Cozy simulation | 4.02 | 50 |
| Deckbuilding | 3.86 | 50 |
| Arcade racing | 3.80 | 50 |
| Turn-based tactics | 3.72 | 50 |
| Rhythm | 3.32 | 50 |
| Cooperative survival | 3.02 | 50 |

**What it shows:** In this fixture, average ratings range from 3.02 for cooperative survival to 4.02 for cozy simulation.  
**Why it matters:** Treat the differences as a prompt to inspect game-specific feedback and test distinct content angles, not as proof that a genre causes satisfaction.

#### Chart 2 — Sentiment polarity by recommendation

| Recommended | Mean sentiment polarity | Reviews |
|---|---:|---:|
| Yes (`1`) | 0.426 | 203 |
| No (`0`) | -0.183 | 97 |

Across all 300 records, Pearson correlation between the 1–5 rating and polarity is **0.839**; the mismatch rule flags **15/300** records.  
**What it shows:** Sentiment generally rises with ratings and is more positive among records marked recommended, with deliberate contradictions visible for inspection.  
**Why it matters:** A team should review mismatches and source context rather than treating automated sentiment as a substitute for ratings or human reading.

#### Chart 3 — Reviewer-age distribution by platform

Age bands are fixture-only bins: 18–24, 25–34, 35–44, and 45+.

| Platform | 18–24 | 25–34 | 35–44 | 45+ | Total |
|---|---:|---:|---:|---:|---:|
| Console | 24 | 20 | 10 | 12 | 66 |
| Handheld PC | 19 | 26 | 15 | 7 | 67 |
| Mobile | 10 | 10 | 5 | 0 | 25 |
| PC | 51 | 38 | 32 | 21 | 142 |

**What it shows:** The synthetic fixture has the largest row count on PC (142) and the smallest on Mobile (25); the age-band mix also differs across these invented records.  
**Why it matters:** The chart demonstrates segmentation controls only; it is not a basis for age-targeting real people, and production review connectors must not collect reviewer ages.

#### Chart 4 — Top 10 synthetic review posts by helpful votes

The row number is the one-based CSV record number, excluding the header.

| Rank | CSV row | Game | Title | Helpful votes |
|---:|---:|---|---|---:|
| 1 | 87 | g03 | Performance notes — Starling Drift #087 | 100 |
| 2 | 90 | g06 | Performance notes — Sproutbound #090 | 97 |
| 3 | 182 | g02 | Restoration notes — Iron Orchard #182 | 94 |
| 4 | 185 | g05 | Restoration notes — Hollow Relay #185 | 91 |
| 5 | 230 | g02 | Soundtrack notes — Iron Orchard #230 | 88 |
| 6 | 234 | g06 | Community notes — Sproutbound #234 | 85 |
| 7 | 277 | g01 | Soundtrack notes — Mosslight Harbor #277 | 82 |
| 8 | 280 | g04 | Soundtrack notes — Velvet Circuit #280 | 79 |
| 9 | 27 | g04 | Performance notes — Velvet Circuit #027 | 76 |
| 10 | 72 | g01 | Tactics notes — Mosslight Harbor #072 | 73 |

**What it shows:** These ten invented records have the largest helpful-vote values in this fixture.  
**Why it matters:** A marketer could inspect which example topics invite useful discussion, while remembering that fixture votes do not measure real community reach.

#### Chart 5 — Topic mentions by synthetic fixture week

| Fixture week | Restoration | Tactics | Performance | Soundtrack | Community |
|---|---:|---:|---:|---:|---:|
| 1 | 8 | 16 | 15 | 16 | 5 |
| 2 | 10 | 14 | 14 | 16 | 6 |
| 3 | 12 | 12 | 13 | 15 | 8 |
| 4 | 14 | 10 | 12 | 14 | 10 |
| 5 | 16 | 8 | 11 | 13 | 12 |

**What it shows:** The generated row sequence increases restoration mentions from 8 to 16 and community mentions from 5 to 12 while tactics mentions decrease from 16 to 8.  
**Why it matters:** This is a chart-rendering example for testing a content calendar; it is not a time trend, since the CSV contains no dates.

### Satisfaction segments

These are game/review cohorts from the synthetic CSV, not demographic personas or real audience identities. Every explanation below is a hypothesis to investigate, not a confirmed cause.

| Segment | Evidence from 50 fixture reviews | Possible explanation to investigate |
|---|---|---|
| **Higher satisfaction — Mosslight Harbor / cozy simulation reviewers** | Average rating **4.02/5**; recommended share **76%**; mean polarity **0.335**. | The catalog describes restoration and relaxed exploration; test whether visible progress is a useful content angle without claiming it caused ratings. |
| **Higher satisfaction — Sproutbound / deckbuilding reviewers** | Average rating **3.86/5**; recommended share **74%**; mean polarity **0.353**. | The catalog describes farming and deckbuilding; investigate whether showing a clear run/plan resonates with viewers. |
| **Lower satisfaction — Velvet Circuit / rhythm reviewers** | Average rating **3.32/5**; recommended share **58%**; mean polarity **0.136**. | Tempo and visual cues are catalog features; inspect actual feedback before assuming timing or readability explains the lower fixture average. |
| **Lower satisfaction — Hollow Relay / cooperative survival reviewers** | Average rating **3.02/5**; recommended share **52%**; mean polarity **0.025**. | The catalog describes shared coordination; ask players about their experience before proposing any product or community change. |

These fixture patterns are prompts for research only. They do not establish causes, represent verified player sentiment, or predict performance.

The topics themselves also have fixture means: community 3.902, soundtrack 3.770, restoration 3.533, tactics 3.500, and performance 3.477. They are generated labels, not validated issue categories.

### Data-informed recommendations

All figures referenced below are synthetic fixture values. Statements about reasons are questions to investigate, not confirmed causes.

**Marketing**

1. A/B test a visible-progress creative angle for g01 and g06; those two game cohorts average 3.94/5 in this fixture. Their catalog entries include restoration/cozy and farming/deckbuilding keywords. Measure real campaign outcomes before scaling.
2. Test distinct, accurate positioning for g04 and g05 rather than hiding them: their combined fixture cohort averages 3.17/5. Ask players what part of rhythm play or cooperative coordination matters to them; the CSV cannot establish why.
3. Use the five-week topic chart only to rehearse calendar planning. Replace it with dated, permission-checked data before calling anything “trending.”

**Product**

1. Inspect the 15/300 rating-polarity contradictions in a human review queue; keep sarcasm and review-bombing as hypotheses until a reviewer confirms context.
2. Review individual g04 and g05 fixture text alongside game features before prioritizing changes; do not infer a feature defect from the 3.17 combined average.
3. Show rating, recommendation, polarity, row count, source/fixture status, and uncertainty together. Do not rank titles using a sentiment score alone.

**Community**

1. Draft a low-pressure prompt asking players which visible restoration or progression moments they would like explained; test the prompt with real, consented community feedback.
2. For cooperative-play content, ask what helps groups coordinate and offer an opt-in discussion rather than claiming the sample has identified a community need.
3. Do not use the synthetic age field to target people. In a real system, omit reviewer-age collection and keep public review data aggregated and source-compliant.

### Five-round human–AI refinement conversation

The conversation below uses only the CSV and its explicit synthetic-week metadata.

**Round 1**

- **Me:** “Does sentiment align with the star ratings?”
- **AI:** “In these 300 synthetic rows, Pearson correlation is 0.839. The defined mismatch rule flags 15 rows (5%): 4–5 stars with negative polarity or 1–2 stars with positive polarity.”
- **My follow-up:** “Show those as exceptions, not as proof the sentiment model is broken.”
- **AI refinement:** “I’ll label them ‘rating–sentiment mismatches for review’ and keep the text and rating visible side by side.”

**Round 2**

- **Me:** “Do recommended reviews have more positive sentiment?”
- **AI:** “Yes in this fixture: recommended=1 has mean polarity 0.426 across 203 rows; recommended=0 has -0.183 across 97 rows.”
- **My follow-up:** “Avoid implying that recommendation causes positive sentiment.”
- **AI refinement:** “The caption will say ‘associated in this synthetic fixture’; it will not claim a causal relationship.”

**Round 3**

- **Me:** “Which platforms have the most records, and can we use the ages for targeting?”
- **AI:** “PC has 142 rows, Handheld PC 67, Console 66, and Mobile 25. The ages are invented test values.”
- **My follow-up:** “Keep age only to demonstrate the chart.”
- **AI refinement:** “I’ll mark the chart synthetic and state that real reviewer ages are not collected or used for targeting.”

**Round 4**

- **Me:** “What changed week over week in topics?”
- **AI:** “In the artificial row cohorts, restoration goes from 8 mentions in fixture week 1 to 16 in week 5; community goes from 5 to 12; tactics goes from 16 to 8.”
- **My follow-up:** “Can we call restoration a live trend?”
- **AI refinement:** “No. The CSV has no timestamps; the week labels are assigned by row order solely for chart testing.”

**Round 5**

- **Me:** “What should I recommend to the product team?”
- **AI:** “The g04/g05 cohort averages 3.17/5 over 100 fixture rows, while g01/g06 averages 3.94/5 over 100. The dataset does not identify causes.”
- **My follow-up:** “Frame the next step as research, not a product fix.”
- **AI refinement:** “I’ll recommend reviewing individual feedback and asking players about rhythm and cooperative-play experiences before prioritizing changes.”

### Illustrative model results panel

**Badge:** **illustrative, synthetic data**

Evaluation split: fixture weeks 1–4 (240 training rows) and fixture week 5 (60 held-out rows). The demonstration model is intentionally simple: predict rating using the training mean for the row’s genre; predict recommended using the training majority for that genre with a 0.50 threshold.

**Example for cooperative survival (g05):**

- **Predicted rating:** 3.20 / 5 (the training genre mean).
- **Predicted recommended:** Yes; the genre’s training recommendation share is 55%.
- **Plain-language interpretation:** “The synthetic training rows for this genre average 3.20 stars, and 55% are marked recommended. This is a fixture-based estimate, not a forecast for actual players.”

**Baseline comparison on the held-out 60 rows:**

| Task | Simple genre model | Baseline | Plain-language reading |
|---|---:|---:|---|
| Rating prediction MAE | 0.950 stars | 1.037 stars (training-set global mean) | The genre lookup is slightly closer on this artificial split; this does not demonstrate real-world predictive value. |
| Recommended prediction accuracy | 71.7% | 71.7% (always predict the training majority class, Yes) | The genre lookup ties the trivial baseline here; it adds no accuracy over always predicting Yes. |

Do not present these as production model results. Rebuild and evaluate against authorized, representative, time-separated data before any real prediction.

## C — game discovery, filters, and recommendations

### Extended game schema

`data/games.json` now includes the requested fields on each catalog record:

```text
user_rating: number (0–10)
rating_count: integer
age_rating: "E" | "E10+" | "T" | "M"
languages: string[]
playtime_hours: number
developers: string[]
keywords: string[]
price: number
```

All values, including rating counts, languages, age ratings, and playtime, are fictional fixture values. They are not verified ratings, official age classifications, observed sales, or live store metadata. `studio`, `genres`, `platforms`, `release_date`, descriptions, and features remain in the schema. `age_rating` display must include “fictional demo value; verify the official rating” until connected to an authorized source.

### Filter panel copy

**Panel title:** Find games to research  
**Intro:** “Filter the synthetic catalog to find titles worth comparing for a content strategy. Results are fixture examples, not current store listings.”

| Control label | Helper text | Validation message |
|---|---|---|
| Release year or decade | “Choose a year range or a decade, not both. Years use the catalog’s release date.” | “Enter four-digit years from 1970–2035.” / “Start year must be on or before end year.” / “Choose either a year range or a decade.” |
| Minimum user rating | “Catalog rating scale: 0–10. This value is synthetic in the demo.” | “Enter a number from 0 to 10.” |
| Minimum rating count | “Minimum number of catalog ratings; synthetic in this fixture.” | “Enter a whole number greater than or equal to 0.” |
| Playtime range (hours) | “Filter by the catalog’s listed playtime estimate.” | “Hours cannot be negative.” / “Minimum playtime must not exceed maximum.” |
| Age rating | “Select one or more values. Demo classifications are fictional; verify official ratings.” | “Choose a listed value: E, E10+, T, or M.” |
| Language | “Match a language listed in the game record.” | “Choose a language from the available catalog values.” |
| Platform | “Choose one or more supported platforms.” | “Choose at least one listed platform or clear the filter.” |
| Developer | “Search the developer names in the catalog.” | “Choose a listed developer or clear the filter.” |
| Genre selection | “Choose how selected genres combine: AND requires every selected genre; OR matches any selected genre.” | “Choose AND or OR.” / “Select at least one genre or clear the filter.” |
| Price (additional) | “Maximum listed price in the catalog currency; free-to-play is $0.” | “Enter a price greater than or equal to $0.” |

**Actions:** “Apply filters,” “Clear all,” and “Save this search.” Empty state: “No fixture games match those filters. Remove a filter or clear all.”

### Ten natural-language search examples

Parsed chips below are examples of deterministic extraction from the fictional catalog, not a promise that a language model will infer every request correctly.

| Search phrase | Parsed filter chips |
|---|---|
| “Cozy games on PC rated at least 8 with short play sessions” | `genre: cozy simulation (OR)` · `platform: PC` · `user_rating ≥ 8` · `playtime_hours ≤ 15` · `keyword: cozy OR short sessions` |
| “Games released in 2024 or 2025, rated E, with English” | `release_year: 2024–2025` · `age_rating: E` · `language: English` |
| “Anything from the 2020s with at least 50 ratings” | `release_decade: 2020s` · `rating_count ≥ 50` |
| “Puzzle games under 12 hours with Japanese” | `genre: sci-fi puzzle OR music puzzle` · `playtime_hours ≤ 12` · `language: Japanese` |
| “Adventure games on console and PC” | `genre: adventure` · `platform: console AND PC` |
| “Show me strategy games for PC, at least 7.5, rated E10+ or T” | `genre: turn-based tactics OR colony management OR sports management` · `platform: PC` · `user_rating ≥ 7.5` · `age_rating: E10+ OR T` |
| “Free mobile games with an E rating” | `price = $0` · `platform: mobile` · `age_rating: E` |
| “Games by Bracken Bell Studio or Pocket Fern Collective” | `developer: Bracken Bell Studio OR Pocket Fern Collective` |
| “Co-op survival on console, 2024–2026, 10 to 30 hours” | `genre: cooperative survival` · `platform: console` · `release_year: 2024–2026` · `playtime_hours: 10–30` |
| “Rhythm AND music puzzle, in English, under $15” | `genre: rhythm AND music puzzle` · `language: English` · `price ≤ $15` |

If a request conflicts with the catalog or combines ambiguous genres, show parsed chips and ask the user to confirm; do not silently broaden the search.

### Similar games with evidence

**Section title:** Similar games, explained  
**Intro:** “These links use only shared catalog genres, keywords, developer names, or explicitly selected audience-pattern tags. Similarity is a navigation aid, not a claim that two games are equivalent.”

- **Mosslight Harbor → Sproutbound:** “Shared keyword: `cozy`.” (g01 and g06 keyword arrays.)
- **Iron Orchard → Sproutbound:** “Shared keyword: `planning`.” (g02 and g06 keyword arrays.)
- **Starling Drift → Velvet Circuit:** “Shared keyword: `short sessions`.” (g03 and g04 keyword arrays.)
- **Mosslight Harbor → Tern & Tallow:** “Shared genre: `adventure`.” (g01 and g07 genre arrays.)

Do not add explanations such as “players also liked” unless a valid, identified audience dataset supports that statement. Current listed explanations are entirely catalog-field overlaps.

### Result cards and the three scores

Every scored result card shows **Content match**, **Sentiment match**, and **Quality**, each with a tooltip:

- **Content match:** “How many of your selected genre/keyword tags also appear in this game’s catalog tags. This is tag overlap, not a prediction of campaign performance.”
- **Sentiment match:** “How close this game’s mean synthetic review polarity is to your selected tone target. This is not a real audience forecast.”
- **Quality:** “The fictional catalog user rating, shown on a 0–100 display scale. It is not an objective quality judgment.”

Demo query: tags `cozy`, `exploration`, `short sessions`; target sentiment polarity `+0.50`. Content match is Jaccard overlap, rounded to the nearest whole percentage: shared tags ÷ distinct tags in the combined query and game keyword sets. Sentiment match is `100 × (1 − |mean fixture polarity − target| ÷ 2)`. Quality is `user_rating × 10`. Every score can be recomputed from `data/games.json` and `data/synthetic_reviews.csv`.

| Game | Content match | Sentiment match | Quality | Evidence shown on card |
|---|---:|---:|---:|---|
| Mosslight Harbor (g01) | 75 | 92 | 80 | 3 of 4 combined tags overlap; 50 review rows, mean polarity 0.335; catalog user_rating 8.0. |
| Iron Orchard (g02) | 0 | 90 | 74 | No selected tags overlap; 50 rows, mean polarity 0.293; catalog user_rating 7.4. |
| Starling Drift (g03) | 17 | 87 | 76 | `short sessions` overlaps; 50 rows, mean polarity 0.231; catalog user_rating 7.6. |
| Velvet Circuit (g04) | 17 | 82 | 66 | `short sessions` overlaps; 50 rows, mean polarity 0.136; catalog user_rating 6.6. |
| Hollow Relay (g05) | 0 | 76 | 60 | No selected tags overlap; 50 rows, mean polarity 0.025; catalog user_rating 6.0. |
| Sproutbound (g06) | 14 | 93 | 77 | `cozy` overlaps; 50 rows, mean polarity 0.353; catalog user_rating 7.7. |

Tooltips and the fixture badge must remain visible on desktop and mobile. If a game has no review fixture or live sentiment source, show “Sentiment match unavailable” rather than inventing a score.

### Saved games and personalized suggestions

**Saved list title:** Your saved games  
**Fixture owner preferences:** PC or Handheld PC; selected tags `cozy` and `planning`; minimum catalog rating 7.0. These preferences belong to the fictional workspace, not a real user profile.

| Saved / suggested title | State | Suggestion copy and evidence |
|---|---|---|
| Mosslight Harbor (g01) | Saved | “Saved for its cozy and exploration keywords.” |
| Iron Orchard (g02) | Saved | “Saved for its tactics and planning keywords.” |
| Sproutbound (g06) | Suggested | “Matches `cozy` and `planning`; supports PC and Handheld PC; catalog user_rating 7.7.” |
| Starling Drift (g03) | Suggested | “Supports PC and Handheld PC; catalog user_rating 7.6. It does not match the saved cozy/planning tags; shown as a platform/rating alternative.” |

Actions: “Save game,” “Remove from saved,” and “Why this suggestion?” The explanation panel cites only the fields above. Do not infer identity, income, age, or private preferences.

### Trending section (fixture-only)

**Heading:** Topic activity in this fixture  
**Badge:** “Synthetic fixture · row-order weeks · not live”  
**Caption:** “The five rows are artificial groups of 60 CSV records, not calendar weeks. The table counts generated topic labels: restoration 8, 10, 12, 14, 16; tactics 16, 14, 12, 10, 8; performance 15, 14, 13, 12, 11; soundtrack 16, 16, 15, 14, 13; community 5, 6, 8, 10, 12.”

**Data refreshed message:** “Fixture data loaded for this demo. It is not live and has no refresh timestamp.”  
For real cached data, show **“Last updated {date} at {time} UTC · cached”** only when a source fetch timestamp exists, and **“Data refreshed from {source} at {time} UTC”** only after successful refresh. When the cache is stale or refresh fails, keep the old timestamp and show the source error; never advance the badge on a failed fetch.

### Compare view (three-game example)

**Title:** Compare games  
**Selected:** Mosslight Harbor (g01), Hollow Relay (g05), Sproutbound (g06). All catalog values and reviews below are synthetic.

| Metric | Mosslight Harbor | Hollow Relay | Sproutbound | Fixture leader |
|---|---:|---:|---:|---|
| Catalog user rating / 10 | 8.0 | 6.0 | 7.7 | Mosslight Harbor |
| Catalog rating count | 201 | 29 | 116 | Mosslight Harbor |
| Price | $14.99 | $17.99 | $15.99 | Mosslight Harbor (lowest) |
| Playtime estimate (hours) | 28.5 | 16.0 | 23.0 | Mosslight Harbor (longest) |
| CSV average rating / 5 (50 rows each) | 4.02 | 3.02 | 3.86 | Mosslight Harbor |
| CSV recommended share | 76% | 52% | 74% | Mosslight Harbor |
| CSV mean sentiment polarity | 0.335 | 0.025 | 0.353 | Sproutbound |

Highlight leaders per metric with a label and icon; do not rely on color alone. “Leader” is limited to this fixture comparison, not a universal ranking.

## Final audit additions

| Requested item | Result | Evidence / developer-side work |
|---|---|---|
| A: Intake returns `title` and `summary` | **Pass (fixture/spec)** | Added fields to all five example intake decisions. Runtime classifier changes are developer-side because no agent implementation exists. |
| A: Four ethics risks and user-facing copy | **Pass (copy)** | Hallucination/provenance, classification confidence/correction, over-automation/approval, and privacy copy is above. Runtime enforcement is developer-side. |
| A: 150-word challenge/solution reflection | **Pass** | Reflection is included above; exact word count validated. |
| A: Queue states pending/approved/rejected/sent | **Pass (spec)** | State meanings and allowed transitions are defined. Persisted state machine and audit log are developer-side. |
| A: User-approved weekly digest email | **Pass (template/spec)** | Subject, body, pre-send approval, and fail-state rule are included. Email rendering, consent/preferences, sending, and send-result persistence are developer-side. |
| B: Requested 300-row CSV schema | **Pass (synthetic fixture)** | `data/synthetic_reviews.csv` has 300 records and exactly the requested columns; 15/300 deliberate sentiment mismatches. |
| B: Five charts with data, title, caption, strategy value | **Pass (fixture analysis)** | Rating by genre, sentiment/recommendation, age/platform, top 10 helpful posts, and synthetic-week topics are specified with data and captions. |
| B: Two high- and two low-satisfaction segments with evidence | **Pass (fixture analysis)** | The two paired cohorts and their 100-row averages are stated as possible explanations, not causes. |
| B: Three recommendations each for marketing/product/community | **Pass (draft)** | Nine recommendations cite fixture values and explicitly distinguish hypotheses from causes. |
| B: Five-round human/AI refinement conversation | **Pass (example)** | Five rounds use only CSV values and the declared synthetic week mapping. |
| B: Model results panel, interpretation, baseline, exact label | **Pass (illustrative only)** | Panel labeled “illustrative, synthetic data” includes a held-out split and baseline comparisons; not production model performance. |
| C: Extended game schema | **Pass (synthetic catalog)** | The original 12-game demo was superseded by Addendum 3’s 48-game, 32-type fixture catalog. All 48 records include the extended fields and are labeled synthetic fixture. |
| C: Filter copy and validation | **Pass (copy/spec)** | All requested filters, helper text, and validation copy are listed. Interactive validation is developer-side. |
| C: Ten natural-language searches and parsed chips | **Pass (examples)** | Ten examples cover the requested filters and AND/OR genre behavior. |
| C: Similar games with grounded explanations | **Pass (catalog examples)** | Four explanations use only shared fixture keywords or genres. |
| C: Saved-games list and personalized suggestions | **Pass (fixture example)** | Saved preferences and suggestions cite catalog fields; account persistence is developer-side. |
| C: Trending section and fixture data | **Pass (synthetic)** | Topic counts derive from CSV row cohorts; no real dates or live trend claim. |
| C: Two/three-game compare view with per-metric leaders | **Pass (fixture example)** | Three-game values and leaders are calculated from catalog and review fixtures. |
| C: Three scores and explanatory tooltips on result cards | **Pass (scoring spec/examples)** | Formula, tooltips, and six fixture scores are included. Runtime calculation and empty-data state are developer-side. |
| C: Last-updated badges and refreshed message | **Pass (copy/spec)** | Fixture, live-cache, success, and failed-refresh copy is defined. Actual cache timestamps and source refresh are developer-side. |

## Developer-side checklist before claiming a working product

- Implement and test authenticated sign-up, sign-in, email verification, password reset, account deletion, and OAuth.
- Implement server-side source connectors only after licensing/terms review; fetch actual data, store provenance/timestamps, and enforce rate limits and robots rules.
- Add review data only from an authorized source, excluding personal reviewer details; do not deploy the synthetic age field as real data.
- Build the dashboard, recommender, filters, charts, score calculations, cache state, approvals, and explicit send/export flows in the actual app.
- Train/evaluate any production model on permitted representative data with a documented baseline; do not reuse the illustrative synthetic scores as model claims.
- Persist approval and email-send audit events; ensure pending or rejected items cannot be sent.
- Deploy the Next.js UI and validate accessibility, privacy/security, email delivery, source failures, and all user flows.
