import type { BookSearchResult } from "../google-books";
import type { ReaderProfile } from "./reader-profile-agent";
import { AgentError, wrapAgentError } from "./types";

export const SCORE_WEIGHTS = {
  contentSimilarity: 0.4,
  genreMatch: 0.25,
  ratingAndCount: 0.2,
  readingPreferenceSuitability: 0.15,
} as const;

export type ScoreBreakdown = {
  contentSimilarity: number;
  genreMatch: number;
  ratingAndCount: number;
  readingPreferenceSuitability: number;
};

export type BookAnalysisResult = BookSearchResult & {
  score: number;
  scoreBreakdown: ScoreBreakdown;
};

function normalized(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function coverageScore(preferences: string[], source: string) {
  const terms = [...new Set(preferences.map(normalized).filter(Boolean))];
  if (!terms.length) return 0;
  const searchableText = normalized(source);
  const matched = terms.filter((term) => searchableText.includes(term)).length;
  return (matched / terms.length) * 100;
}

function languageName(value: string) {
  const trimmed = value.trim();
  if (/^[a-z]{2,3}$/i.test(trimmed)) {
    try {
      return new Intl.DisplayNames(["en"], { type: "language" }).of(trimmed.toLowerCase())?.toLowerCase() ?? trimmed.toLowerCase();
    } catch {
      return trimmed.toLowerCase();
    }
  }
  return normalized(trimmed);
}

function preferenceSuitability(profile: ReaderProfile, book: BookSearchResult) {
  const checks: boolean[] = [];

  if (profile.maxPages !== null) {
    checks.push(book.pageCount !== undefined && book.pageCount <= profile.maxPages);
  }
  if (profile.minRating !== null) {
    checks.push(book.averageRating !== undefined && book.averageRating >= profile.minRating);
  }
  if (profile.language) {
    checks.push(Boolean(book.language && languageName(book.language) === languageName(profile.language)));
  }

  return checks.length ? (checks.filter(Boolean).length / checks.length) * 100 : 100;
}

function ratingAndCount(book: BookSearchResult) {
  const ratingScore = book.averageRating === undefined
    ? 0
    : (Math.max(0, Math.min(5, book.averageRating)) / 5) * 100;
  const countScore = book.ratingsCount === undefined || book.ratingsCount <= 0
    ? 0
    : Math.min(Math.log1p(book.ratingsCount) / Math.log1p(1000), 1) * 100;

  return ratingScore * 0.7 + countScore * 0.3;
}

function roundScore(value: number) {
  return Math.round(value * 10) / 10;
}

function roundNormalizedScore(value: number) {
  return Math.round(value * 10) / 1000;
}

export function runBookAnalysisAgent(
  profile: ReaderProfile,
  candidates: BookSearchResult[],
): BookAnalysisResult[] {
  try {
    if (!Array.isArray(candidates)) throw new Error("Book candidates must be an array.");

    return candidates
      .map((book): BookAnalysisResult => {
        const contentSimilarity = coverageScore(profile.themes, `${book.title} ${book.description ?? ""}`);
        const genreMatch = coverageScore(profile.genres, (book.categories ?? []).join(" "));
        const ratingScore = ratingAndCount(book);
        const suitability = preferenceSuitability(profile, book);
        const score = roundNormalizedScore(
          contentSimilarity * SCORE_WEIGHTS.contentSimilarity
          + genreMatch * SCORE_WEIGHTS.genreMatch
          + ratingScore * SCORE_WEIGHTS.ratingAndCount
          + suitability * SCORE_WEIGHTS.readingPreferenceSuitability,
        );

        return {
          ...book,
          score,
          scoreBreakdown: {
            contentSimilarity: roundScore(contentSimilarity),
            genreMatch: roundScore(genreMatch),
            ratingAndCount: roundScore(ratingScore),
            readingPreferenceSuitability: roundScore(suitability),
          },
        };
      })
      .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title) || left.id.localeCompare(right.id));
  } catch (error) {
    if (error instanceof AgentError) throw error;
    throw wrapAgentError("book-analysis", "The Book Analysis Agent could not score these books.", error);
  }
}