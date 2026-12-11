import { describe, expect, it, vi } from "vitest";

import { runBookResearchAgent } from "./book-research-agent";
import type { ReaderProfile } from "./reader-profile-agent";
import { AgentError } from "./types";

const profile: ReaderProfile = {
  genres: ["Fantasy"],
  themes: ["dragons", "Fantasy"],
  language: null,
  maxPages: null,
  minRating: null,
};

describe("Book Research Agent", () => {
  it("searches preference subjects, requests up to 40 records, and deduplicates results", async () => {
    const books = Array.from({ length: 12 }, (_, index) => ({ id: `book-${index}`, title: `Title ${index}` }));
    const searchBooks = vi.fn().mockResolvedValue({ books, totalItems: books.length });

    const result = await runBookResearchAgent(profile, { searchBooks });

    expect(searchBooks).toHaveBeenCalledTimes(2);
    expect(searchBooks).toHaveBeenNthCalledWith(1, "Fantasy", "subject", 40);
    expect(searchBooks).toHaveBeenNthCalledWith(2, "dragons", "subject", 40);
    expect(result.candidates).toHaveLength(12);
    expect(result.queryTerms).toEqual(["Fantasy", "dragons"]);
    expect(result.source).toBe("Google Books");
  });

  it("broadens subject searches into all-field and general-book queries across retry modes", async () => {
    const searchBooks = vi.fn().mockResolvedValue({ books: [], totalItems: 0 });

    await runBookResearchAgent(profile, { mode: "focused", searchBooks });
    expect(searchBooks).toHaveBeenNthCalledWith(1, "Fantasy", "subject", 40);
    searchBooks.mockClear();

    await runBookResearchAgent(profile, { mode: "expanded", searchBooks });
    expect(searchBooks).toHaveBeenNthCalledWith(1, "Fantasy", "all", 40);
    searchBooks.mockClear();

    await runBookResearchAgent(profile, { mode: "broad", searchBooks });
    expect(searchBooks).toHaveBeenCalledWith("books", "all", 40);
  });

  it("keeps successful searches when one preference query fails", async () => {
    const searchBooks = vi.fn().mockImplementation(async (term: string) => {
      if (term !== "Fantasy") throw new Error("quota");
      return { books: [{ id: "one", title: "One" }], totalItems: 1 };
    });

    const result = await runBookResearchAgent(profile, { searchBooks });
    expect(result.candidates.map((book) => book.id)).toEqual(["one"]);
    expect(result.failedQueries).toEqual(["dragons"]);
  });

  it("throws a typed error when every Google Books query fails", async () => {
    const searchBooks = vi.fn().mockImplementation(async () => {
      throw new Error("unavailable");
    });
    await expect(runBookResearchAgent(profile, { searchBooks })).rejects.toBeInstanceOf(AgentError);
  });
});