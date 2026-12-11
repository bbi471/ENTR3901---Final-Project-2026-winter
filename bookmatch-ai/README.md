# BookMatch AI

BookMatch AI is an AI-powered book discovery app. It includes Google Books search, Supabase email/password authentication, a four-agent recommendation workflow, and a personal saved-books library.

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
cd bookmatch-ai
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Configure Supabase to sign in, `OPENAI_API_KEY` to run recommendations, and optionally `GOOGLE_BOOKS_API_KEY` to use your own Google Cloud quota.

## Configure Supabase

1. Create a Supabase project.
2. In the Supabase SQL Editor, run [`supabase/migrations/20261208000000_auth_schema.sql`](supabase/migrations/20261208000000_auth_schema.sql) to create the profile, preference, saved-book, and recommendation-history tables and their RLS policies.
3. In Authentication URL Configuration, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URLs.
4. Put the project URL and public anon/publishable key in `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, then restart the dev server.

The app only uses the public anon/publishable key in browser code. Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable. If email confirmation is enabled, confirm the registration email before signing in.

## Test authentication

1. Visit `/register`, create an account, and confirm the email if prompted.
2. Visit `/login` and sign in with that account.
3. Open `/recommendations` and `/library`; while signed out, each route should redirect to `/login`.
4. Select **Sign out**, then revisit a protected route to confirm it redirects again.
5. Use **Forgot password?**, follow the emailed link, and set a new password on `/reset-password`.

## AI recommendation workflow

Open `/recommendations`, describe what you want to read, optionally choose a genre, minimum rating, and page limit, then select **Recommend books**. Agent starts, completions, and actual branch decisions stream to the page while work is in progress. Recommendations show Google Books data, deterministic match scores, and evidence-checked explanations. **Save to My Library** writes to the authenticated user's `saved_books` table.

The authenticated `POST /api/recommendations` endpoint streams NDJSON progress events and finishes with the extracted profile, candidate counts, ranked recommendations, and execution trace. Research retries use focused subject queries, expanded all-field queries, then a broad fallback, with at most two retries. The quality gate requires three candidates scoring at least `0.65`; if needed, maximum-page and minimum-rating constraints are relaxed and scored again. Google Books is the source of book records; the explanation agent only selects preference terms verified in those records, while TypeScript constructs the final explanation. The OpenAI key is never included in browser code.

Run the independent agent tests and checks with:

```bash
npm test
npm run typecheck
npm run build
```

## Verify book data

Open `/discover` and search for a title, author, or subject. To inspect the raw app response, run:

```bash
curl "http://localhost:3000/api/books?q=The%20Hobbit&field=title"
```

The response contains Google Books volume IDs and only the metadata supplied by Google Books. Missing fields are omitted. Google can return a quota error; configure your own API key if the public quota is unavailable.

## Project structure

- `src/app`: homepage and routes for login, registration, book search, library, book details, and AI agents
- `src/app/discover`: Google Books search page
- `src/app/recommendations`: AI recommendation workflow UI
- `src/app/api/books`: server-side Google Books search endpoint
- `src/app/api/recommendations`: authenticated recommendation workflow endpoint
- `src/app/api/library`: authenticated saved-book endpoint
- `src/lib/google-books.ts`: reusable Google Books API service and response normalization
- `src/lib/agents`: independent recommendation agents and orchestration
- `src/lib/openai.ts`: shared server-side OpenAI client and model configuration
- `src/lib/supabase`: Supabase browser and server client setup
- `src/components/auth`: registration, login, recovery, and sign-out UI
- `src/middleware.ts`: protects recommendations and library routes
- `supabase/migrations`: database schema, trigger, and RLS policies