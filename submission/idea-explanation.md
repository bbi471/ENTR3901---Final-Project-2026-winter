# BookMatch AI

## Business problem

Readers face an information-rich but decision-poor discovery experience. Generic bestseller lists,
store rankings, and general-purpose chatbots do not consistently account for a reader's mood,
genre preferences, themes, language, rating expectations, or available reading time. This creates
decision fatigue and makes it easy to abandon a book after a poor recommendation.

## Solution

BookMatch AI is a personalized book-discovery MVP. A reader describes what they want to read and
can add genre, rating, and page-limit constraints. The system extracts a reader profile, searches
the Google Books API, scores suitable candidates, retries or relaxes constraints when needed, and
produces evidence-grounded explanations for the final recommendations.

The product is supported by Supabase email/password authentication and a private saved-books library.
It also exposes the workflow's agent decisions, so users can see candidate availability and quality
threshold results rather than receiving an unexplained ranking.

## Target users and value

Primary users include frequent readers, students, book clubs, and readers looking for a specific
mood or theme. The product saves discovery time and improves confidence by showing why each
candidate matches the request. A saved library provides an ongoing reading list and a foundation
for future personalization.

## Business model

- **Free:** limited monthly AI recommendations
- **Premium:** higher usage limits, advanced filters, and synchronized reading history
- **Partnerships:** ethically disclosed affiliate links to bookstores
- **B2B:** curated reading experiences for libraries, schools, and book clubs

Initial acquisition channels are book communities, university reading groups, content around
reading recommendations, and partnerships with independent bookstores. Estimated demand should
be validated by interviews and a waitlist before committing to a paid launch.

## Differentiation

Unlike generic ranking lists, BookMatch:

- uses real, live book metadata;
- calculates a transparent match score;
- adapts search breadth and constraints when evidence is weak;
- grounds explanations in recorded categories and descriptions; and
- protects each user's saved library with Supabase row-level security.

## Preliminary feasibility

Google Books supplies public metadata without requiring a custom catalog. OpenAI can interpret
reader preferences while deterministic TypeScript code performs scoring and evidence verification.
The main technical risk is API availability or quota limits; the app must show clear retry and
fallback states. The next validation step is to test whether users prefer this explainable workflow
to existing recommendation sites and whether they save or act on recommendations.

## Brand

- **Name:** BookMatch AI
- **Positioning:** A more personal way to find the next book
- **Palette:** deep navy, warm cream, gold, and muted green
- **Logo:** a simple circular `b` wordmark
