# BookMatch AI Presentation Notes

## Slide 1: Problem

Book discovery is abundant but poorly matched. Readers face thousands of titles and generic lists
that often ignore mood, themes, constraints, and the reason a recommendation fits.

## Slide 2: Solution

BookMatch converts a reader's request into a structured profile, retrieves real Google Books records,
scores candidates, applies conditional branches, and produces evidence-grounded explanations.
The architecture combines Next.js, Supabase, OpenAI, Google Books, and a deterministic orchestration layer.

## Slide 3: Business model

Start with free recommendations and premium limits, then add bookstore affiliate revenue and
B2B subscriptions for libraries, schools, and book clubs. Validate willingness to pay through
interviews and measured conversion rates.

## Slide 4: Impact

The MVP reduces search effort, exposes why a recommendation fits, and gives users a persistent
library. Future impact metrics should include save rate, click-through rate, return rate, and
recommendation completion.

## Slide 5: How it was built

Explain that the Reader Profile, Book Research, Book Analysis, and Recommendation agents are
separate modules. Two conditions control candidate retries and score-threshold relaxation.
Supabase enforces authentication and row-level ownership of saved books.

## Slide 6: Roadmap

Next steps are usage analytics, preference memory, collaborative book clubs, retailer links,
library integrations, mobile packaging, and expanded external-data sources.
