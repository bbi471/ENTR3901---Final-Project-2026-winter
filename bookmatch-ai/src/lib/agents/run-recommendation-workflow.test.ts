import { describe, expect, it, vi } from "vitest";
import type { BookSearchResult } from "../google-books";
import { runBookAnalysisAgent, type BookAnalysisResult } from "./book-analysis-agent";
import type { BookResearchResult } from "./book-research-agent";
import type { ReaderProfile } from "./reader-profile-agent";
import type { BookRecommendation } from "./recommendation-agent";
import {
  MAX_SEARCH_RETRIES,
  runRecommendationWorkflow,
  type WorkflowExecutionRecord,
} from "./run-recommendation-workflow";

const profile: ReaderProfile = {
  genres: ["fantasy"],
  themes: ["found family"],
  language: null,
  maxPages: 100,
  minRating: 4.5,
};

function makeCandidate(id: string): BookSearchResult {
  return {
    id,
    title: `A Tale ${id}`,
    description: "A found family journey.",
    pageCount: 200,
    averageRating: 4,
    ratingsCount: 1000,
  };
}

function researchResult(candidates: BookSearchResult[], queryTerm: string): BookResearchResult {
  return { source: "Google Books", queryTerms: [queryTerm], candidates, failedQueries: [] };
}

function makeRecommendations(books: BookAnalysisResult[]): BookRecommendation[] {
  return books.slice(0, 3).map((book) => ({ book, explanation: "Verified preference match." }));
}

function branchEvents(
  trace: WorkflowExecutionRecord[],
  branch: "candidate-availability" | "score-threshold",
) {
  return trace.filter((event): event is Extract<WorkflowExecutionRecord, { type: "condition" }> => {
    return event.type === "condition" && event.branch === branch;
  });
}

describe("Recommendation workflow orchestration", () => {
  it("retries research, then relaxes filters and continues through both branches", async () => {
    const candidates = Array.from({ length: 5 }, (_, index) => makeCandidate(`book-${index}`));
    const researchModes: string[] = [];
    const progressEvents: WorkflowExecutionRecord[] = [];
    const research = vi.fn(async (_readerProfile, options) => {
      const mode = options?.mode ?? "focused";
      researchModes.push(mode);
      return researchResult(mode === "focused" ? candidates.slice(0, 2) : candidates, mode);
    });
    const recommend = vi.fn(async (_readerProfile, books) => makeRecommendations(books));

    const result = await runRecommendationWorkflow("Fantasy with found family", {
      readProfile: async () => profile,
      research,
      analyze: runBookAnalysisAgent,
      recommend,
      onProgress: (event) => progressEvents.push(event),
    });

    expect(result.status).toBe("completed");
    expect(result.retryCount).toBe(1);
    expect(result.candidateCount).toBe(5);
    expect(researchModes).toEqual(["focused", "expanded"]);
    expect(branchEvents(result.executionTrace, "candidate-availability").map((event) => event.decision))
      .toEqual(["retry", "continue"]);
    expect(branchEvents(result.executionTrace, "score-threshold").map((event) => event.decision))
      .toEqual(["relax", "continue"]);
    expect(result.executionTrace).toContainEqual(expect.objectContaining({
      type: "agent",
      agent: "Book Analysis Agent",
      status: "completed",
      relaxedFilters: ["maxPages", "minRating"],
    }));
    expect(progressEvents).toEqual(result.executionTrace);
    expect(progressEvents).toContainEqual(expect.objectContaining({ agent: "Reader Profile Agent", status: "started" }));
    expect(progressEvents).toContainEqual(expect.objectContaining({ agent: "Recommendation Agent", status: "started" }));
    expect(recommend).toHaveBeenCalledTimes(1);
    expect(result.recommendations).toHaveLength(3);
  });

  it("continues through both successful first-pass branches without retries or relaxation", async () => {
    const unconstrainedProfile: ReaderProfile = { ...profile, maxPages: null, minRating: null };
    const candidates = Array.from({ length: 5 }, (_, index) => ({
      ...makeCandidate(`fit-${index}`),
      categories: ["Fantasy"],
      pageCount: undefined,
      averageRating: undefined,
      ratingsCount: undefined,
    }));
    const research = vi.fn(async () => researchResult(candidates, "focused"));
    const analyze = vi.fn(runBookAnalysisAgent);
    const recommend = vi.fn(async (_readerProfile, books) => makeRecommendations(books));

    const result = await runRecommendationWorkflow("Fantasy and found family", {
      readProfile: async () => unconstrainedProfile,
      research,
      analyze,
      recommend,
    });

    expect(result.status).toBe("completed");
    expect(result.retryCount).toBe(0);
    expect(branchEvents(result.executionTrace, "candidate-availability").map((event) => event.decision))
      .toEqual(["continue"]);
    expect(branchEvents(result.executionTrace, "score-threshold").map((event) => event.decision))
      .toEqual(["continue"]);
    expect(analyze).toHaveBeenCalledTimes(1);
    expect(recommend).toHaveBeenCalledTimes(1);
  });

  it("stops after the initial search and two retries when fewer than five suitable candidates exist", async () => {
    const oneCandidate = [makeCandidate("only-book")];
    const modes: string[] = [];
    const analyze = vi.fn(runBookAnalysisAgent);
    const recommend = vi.fn(async (_readerProfile, books) => makeRecommendations(books));
    const research = vi.fn(async (_readerProfile, options) => {
      modes.push(options?.mode ?? "focused");
      return researchResult(oneCandidate, options?.mode ?? "focused");
    });

    const result = await runRecommendationWorkflow("Fantasy with found family", {
      readProfile: async () => profile,
      research,
      analyze,
      recommend,
    });

    expect(MAX_SEARCH_RETRIES).toBe(2);
    expect(result.status).toBe("insufficient_candidates");
    expect(result.retryCount).toBe(2);
    expect(modes).toEqual(["focused", "expanded", "broad"]);
    expect(branchEvents(result.executionTrace, "candidate-availability").map((event) => event.decision))
      .toEqual(["retry", "retry", "stop"]);
    expect(analyze).not.toHaveBeenCalled();
    expect(recommend).not.toHaveBeenCalled();
  });

  it("returns a safe unavailable result and records each failed research attempt", async () => {
    const result = await runRecommendationWorkflow("Fantasy", {
      readProfile: async () => ({ ...profile, maxPages: null, minRating: null }),
      research: async () => { throw new Error("provider unavailable"); },
    });

    expect(result.status).toBe("research_unavailable");
    expect(result.recommendations).toEqual([]);
    expect(result.executionTrace.filter((event) => event.type === "agent" && event.agent === "Book Research Agent"))
      .toHaveLength((MAX_SEARCH_RETRIES + 1) * 2);
    expect(result.executionTrace.filter((event) => event.type === "agent" && event.agent === "Book Research Agent" && event.status === "failed"))
      .toHaveLength(MAX_SEARCH_RETRIES + 1);
  });
});