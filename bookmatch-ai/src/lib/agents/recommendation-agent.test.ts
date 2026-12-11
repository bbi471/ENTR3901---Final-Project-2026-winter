import { beforeEach, describe, expect, it, vi } from "vitest";

const { createCompletion } = vi.hoisted(() => ({ createCompletion: vi.fn() }));

vi.mock("../openai", () => ({
  getOpenAIClient: () => ({ chat: { completions: { create: createCompletion } } }),
  OPENAI_MODEL: "test-model",
}));

import { runRecommendationAgent } from "./recommendation-agent";
import type { BookAnalysisResult } from "./book-analysis-agent";
import type { ReaderProfile } from "./reader-profile-agent";
import { AgentError } from "./types";

const profile: ReaderProfile = {
  genres: ["mystery"],
  themes: ["small town"],
  language: null,
  maxPages: null,
  minRating: null,
};

const books: BookAnalysisResult[] = [
  {
    id: "lower",
    title: "Lower Ranked",
    averageRating: 4.8,
    ratingsCount: 400,
    score: 50,
    scoreBreakdown: { contentSimilarity: 50, genreMatch: 50, ratingAndCount: 90, readingPreferenceSuitability: 0 },
  },
  {
    id: "higher",
    title: "Higher Ranked",
    description: "A mystery in a small town.",
    score: 90,
    scoreBreakdown: { contentSimilarity: 100, genreMatch: 100, ratingAndCount: 0, readingPreferenceSuitability: 0 },
  },
];

describe("Recommendation Agent", () => {
  beforeEach(() => createCompletion.mockReset());

  it("ranks by deterministic scores and keeps authoritative book metadata", async () => {
    createCompletion.mockResolvedValueOnce({
      choices: [{ message: { content: JSON.stringify({ evidence: [
        { bookId: "lower", matchedGenres: ["mystery"], matchedThemes: ["small town"] },
        { bookId: "higher", matchedGenres: ["mystery"], matchedThemes: ["small town"] },
        { bookId: "invented", matchedGenres: ["mystery"], matchedThemes: [] },
      ] }) } }],
    });

    const result = await runRecommendationAgent(profile, books);

    expect(result.map((item) => item.book.id)).toEqual(["higher", "lower"]);
    expect(result[1].book.averageRating).toBe(4.8);
    expect(result[0].book.averageRating).toBeUndefined();
    expect(result[0].explanation).toBe("Its title or description includes small town.");
    expect(result[1].explanation).toBe("It is among the highest-scoring retrieved matches, though Google Books provides limited direct matching details.");
    const promptData = JSON.parse(createCompletion.mock.calls[0][0].messages[1].content);
    expect(promptData.books[0]).not.toHaveProperty("averageRating");
    expect(promptData.books[0]).not.toHaveProperty("ratingsCount");
    expect(promptData.books[0]).not.toHaveProperty("score");
  });

  it("reports an agent error when the model omits a candidate explanation", async () => {
    createCompletion.mockResolvedValueOnce({ choices: [{ message: { content: JSON.stringify({ evidence: [] }) } }] });
    await expect(runRecommendationAgent(profile, books)).rejects.toBeInstanceOf(AgentError);
  });
});