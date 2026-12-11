import { searchGoogleBooks as defaultSearchGoogleBooks, type BookSearchField, type BookSearchResult } from "../google-books";
import type { ReaderProfile } from "./reader-profile-agent";
import { AgentError, wrapAgentError } from "./types";

const MAX_SEARCH_TERMS = 5;
const MAX_CANDIDATES = 40;
type SearchGoogleBooks = typeof defaultSearchGoogleBooks;

export type ResearchSearchMode = "focused" | "expanded" | "broad";

export type BookResearchOptions = {
  mode?: ResearchSearchMode;
  searchBooks?: SearchGoogleBooks;
};

export type BookResearchResult = {
  source: "Google Books";
  queryTerms: string[];
  candidates: BookSearchResult[];
  failedQueries: string[];
};

export async function runBookResearchAgent(
  profile: ReaderProfile,
  options: BookResearchOptions = {},
): Promise<BookResearchResult> {
  try {
    const mode = options.mode ?? "focused";
    const searchBooks = options.searchBooks ?? defaultSearchGoogleBooks;
    const preferenceTerms = [...profile.genres, ...profile.themes]
      .map((term) => term.trim())
      .filter(Boolean);
    const uniquePreferences = [...new Set(preferenceTerms)].slice(0, MAX_SEARCH_TERMS);
    const queryTerms = uniquePreferences.length ? uniquePreferences : ["books"];
    if (mode === "broad" && !queryTerms.includes("books")) queryTerms.push("books");
    const field: BookSearchField = mode === "focused" && uniquePreferences.length ? "subject" : "all";
    const queries = queryTerms.map((term) => ({ term, field }));

    const results = await Promise.all(queries.map(async ({ term, field }) => {
      try {
        const result = await searchBooks(term, field, 40);
        return { term, books: result.books, failed: false };
      } catch {
        return { term, books: [], failed: true };
      }
    }));

    const candidates = new Map<string, BookSearchResult>();
    const failedQueries: string[] = [];
    let successfulQueries = 0;

    results.forEach((result) => {
      if (result.failed) {
        failedQueries.push(result.term);
        return;
      }

      successfulQueries += 1;
      result.books.forEach((book) => {
        if (!candidates.has(book.id)) candidates.set(book.id, book);
      });
    });

    if (successfulQueries === 0) {
      throw new Error("Google Books could not be reached for any search term.");
    }

    return {
      source: "Google Books",
      queryTerms: queries.map(({ term }) => term),
      candidates: [...candidates.values()].slice(0, MAX_CANDIDATES),
      failedQueries,
    };
  } catch (error) {
    throw wrapAgentError("book-research", "The Book Research Agent could not retrieve books from Google Books.", error);
  }
}