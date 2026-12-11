import { describe, expect, it } from "vitest";
import { runBookAnalysisAgent } from "./book-analysis-agent";
import type { ReaderProfile } from "./reader-profile-agent";

const profile: ReaderProfile = {
  genres: ["fantasy"],
  themes: ["found family"],
  language: "English",
  maxPages: 400,
  minRating: 4,
};

describe("Book Analysis Agent", () => {
  it("uses deterministic weighted scores and preserves Google Books fields", () => {
    const book = {
      id: "google-id",
      title: "The Example",
      description: "A found family journey.",
      categories: ["Fantasy"],
      language: "en",
      pageCount: 300,
      averageRating: 4.5,
      ratingsCount: 100,
    };

    const [result] = runBookAnalysisAgent(profile, [book]);

    expect(result.score).toBe(0.966);
    expect(result.scoreBreakdown).toEqual({
      contentSimilarity: 100,
      genreMatch: 100,
      ratingAndCount: 83,
      readingPreferenceSuitability: 100,
    });
    expect(result.averageRating).toBe(book.averageRating);
    expect(result.ratingsCount).toBe(book.ratingsCount);
    expect(result.title).toBe(book.title);
  });

  it("does not infer ratings or preference matches when source fields are missing", () => {
    const [result] = runBookAnalysisAgent(profile, [{ id: "unrated", title: "Unknown" }]);
    expect(result.scoreBreakdown).toEqual({
      contentSimilarity: 0,
      genreMatch: 0,
      ratingAndCount: 0,
      readingPreferenceSuitability: 0,
    });
    expect(result.averageRating).toBeUndefined();
  });

  it("treats omitted constraints as neutral after filters are relaxed", () => {
    const relaxedProfile: ReaderProfile = {
      genres: ["fantasy"],
      themes: ["found family"],
      language: null,
      maxPages: null,
      minRating: null,
    };
    const [result] = runBookAnalysisAgent(relaxedProfile, [{
      id: "candidate",
      title: "A book about found family",
      categories: ["Fantasy"],
    }]);

    expect(result.score).toBe(0.8);
    expect(result.scoreBreakdown.readingPreferenceSuitability).toBe(100);
  });
});