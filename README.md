# ENTR3901 Final Project

This repository contains project materials and runnable prototypes for ENTR3901:
**Harnessing Artificial Intelligence for Business**.

## BookMatch AI

BookMatch AI is an AI-powered book discovery MVP. It uses Next.js, Supabase authentication,
OpenAI, Google Books, a four-agent recommendation workflow, and two conditional branches.

The runnable BookMatch app is in [`bookmatch-ai/`](./bookmatch-ai/).

```bash
cd bookmatch-ai
npm install
cp .env.example .env.local
npm run dev
```

See [the BookMatch app README](./bookmatch-ai/README.md) for setup instructions.

Submission materials are in [`submission/`](./submission/):

- [One-page idea explanation](./submission/idea-explanation.md)
- [Six-slide presentation](./submission/presentation.pptx)
- [Presentation speaker notes](./submission/presentation-notes.md)
- [Two-minute demo script](./submission/demo-script.md)
- [Submission readiness checklist](./submission/readiness-checklist.md)

## GameWiseMatch course package

The repository also contains the earlier GameWiseMatch concept, brand/design assets,
fictional game and persona data, workflow examples, and course deliverables.

- Read [the course deliverables](docs/course-deliverables.md) for the page inventory,
  data-source plan, account emails, business reasoning, demo script, and final audit.
- Read [Addendum 2 deliverables](docs/addendum-2-deliverables.md) for agent
  triage/safety, approval states, and review analytics.
- Read [Addendum 3 deliverables](docs/addendum-3-deliverables.md) for taxonomy,
  filter copy, feedback fixtures, dashboard captions, and sign-up states.
- Open [the click-through prototype](design/click-through-prototype.html) for the
  account and workflow screens.
- Open [the synthetic game catalog](data/games.json) and
  [feedback fixture](data/feedback.json).

The static click-through prototype does not submit forms or fetch external data.
Files under `data/fixtures/`, `data/examples/`, and other fixture directories are
synthetic data for tests and explicitly labeled demonstrations, not live research.

## Runnable Next.js app

A separate Next.js app is in [`web/`](web/). It includes synthetic game and feedback
filters, an evaluation dashboard, and Supabase email/password account flows. The
classifier currently uses its deterministic fallback; no hosted LLM/agent provider
or live public game-data connector is configured.

For setup and deployment requirements, see the [GitHub repository documentation](.)
and the app-specific READMEs.
