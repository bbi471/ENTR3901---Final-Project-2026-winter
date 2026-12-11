import type { BookSearchResult } from "../google-books";
import type { BookRecommendation } from "./recommendation-agent";
import { runRecommendationAgent } from "./recommendation-agent";
import { runBookAnalysisAgent, type BookAnalysisResult } from "./book-analysis-agent";
import { runBookResearchAgent, type BookResearchOptions, type ResearchSearchMode } from "./book-research-agent";
import { runReaderProfileAgent, type ReaderProfile } from "./reader-profile-agent";

export const MAX_SEARCH_RETRIES = 2;
export const MINIMUM_CANDIDATES = 5;
export const MINIMUM_QUALIFYING_BOOKS = 3;
export const MINIMUM_SCORE = 0.65;

const searchModes: ResearchSearchMode[] = ["focused", "expanded", "broad"];

export type WorkflowAgentName =
  | "Reader Profile Agent"
  | "Book Research Agent"
  | "Book Analysis Agent"
  | "Recommendation Agent";

export type WorkflowExecutionRecord =
  | {
      type: "agent";
      agent: WorkflowAgentName;
      status: "started" | "completed" | "failed" | "skipped";
      attempt?: number;
      searchMode?: ResearchSearchMode;
      candidateCount?: number;
      suitableBookCount?: number;
      recommendationCount?: number;
      relaxedFilters?: string[];
      error?: string;
    }
  | {
      type: "condition";
      branch: "candidate-availability";
      decision: "continue" | "retry" | "stop";
      attempt: number;
      suitableBookCount: number;
      required: number;
    }
  | {
      type: "condition";
      branch: "score-threshold";
      evaluation: "strict" | "relaxed";
      decision: "continue" | "relax" | "stop" | "skipped";
      scoredBookCount: number;
      qualifyingBookCount: number;
      required: number;
      scoreThreshold: number;
    };

export type WorkflowStatus = "completed" | "insufficient_candidates" | "research_unavailable" | "insufficient_scores";

export type RecommendationWorkflowResult = {
  status: WorkflowStatus;
  message?: string;
  profile: ReaderProfile;
  source: "Google Books";
  queryTerms: string[];
  retryCount: number;
  candidateCount: number;
  suitableBookCount: number;
  failedQueries: string[];
  recommendations: BookRecommendation[];
  executionTrace: WorkflowExecutionRecord[];
};

export class WorkflowExecutionError extends Error {
  readonly cause: unknown;
  readonly executionTrace: WorkflowExecutionRecord[];

  constructor(cause: unknown, executionTrace: WorkflowExecutionRecord[]) {
    super(cause instanceof Error ? cause.message : "The recommendation workflow failed.");
    this.name = "WorkflowExecutionError";
    this.cause = cause;
    this.executionTrace = executionTrace;
  }
}

export type WorkflowAgents = {
  readProfile: typeof runReaderProfileAgent;
  research: typeof runBookResearchAgent;
  analyze: typeof runBookAnalysisAgent;
  recommend: typeof runRecommendationAgent;
};

type WorkflowOptions = Partial<WorkflowAgents> & {
  onProgress?: (record: WorkflowExecutionRecord) => void;
};

function normalized(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function isSuitableCandidate(profile: ReaderProfile, book: BookSearchResult) {
  const preferences = [...profile.genres, ...profile.themes].map(normalized).filter(Boolean);
  if (!preferences.length) return true;

  const source = normalized(`${book.title} ${(book.categories ?? []).join(" ")} ${book.description ?? ""}`);
  return preferences.some((preference) => source.includes(preference));
}

function qualifyingBooks(analyses: BookAnalysisResult[]) {
  return analyses.filter((book) => book.score >= MINIMUM_SCORE);
}

function skippedQualityBranch(record: (event: WorkflowExecutionRecord) => void, scoredBookCount: number) {
  record({
    type: "condition",
    branch: "score-threshold",
    evaluation: "strict",
    decision: "skipped",
    scoredBookCount,
    qualifyingBookCount: 0,
    required: MINIMUM_QUALIFYING_BOOKS,
    scoreThreshold: MINIMUM_SCORE,
  });
}

export async function runRecommendationWorkflow(
  request: string,
  options: WorkflowOptions = {},
): Promise<RecommendationWorkflowResult> {
  const agents: WorkflowAgents = {
    readProfile: options.readProfile ?? runReaderProfileAgent,
    research: options.research ?? runBookResearchAgent,
    analyze: options.analyze ?? runBookAnalysisAgent,
    recommend: options.recommend ?? runRecommendationAgent,
  };
  const executionTrace: WorkflowExecutionRecord[] = [];
  const record = (event: WorkflowExecutionRecord) => {
    executionTrace.push(event);
    try {
      options.onProgress?.(event);
    } catch {
      // Progress listeners must not interrupt recommendation execution.
    }
  };

  let profile: ReaderProfile;
  record({ type: "agent", agent: "Reader Profile Agent", status: "started" });
  try {
    profile = await agents.readProfile(request);
    record({ type: "agent", agent: "Reader Profile Agent", status: "completed" });
  } catch (error) {
    record({
      type: "agent",
      agent: "Reader Profile Agent",
      status: "failed",
      error: error instanceof Error ? error.message : "Agent failed.",
    });
    throw new WorkflowExecutionError(error, executionTrace);
  }

  const candidates = new Map<string, BookSearchResult>();
  const retrievedCandidates = new Map<string, BookSearchResult>();
  const queryTerms = new Set<string>();
  const failedQueries = new Set<string>();
  let successfulResearchAttempts = 0;
  let researchAttempts = 0;
  let candidateThresholdMet = false;

  for (let retry = 0; retry <= MAX_SEARCH_RETRIES; retry += 1) {
    researchAttempts += 1;
    const attempt = retry + 1;
    const searchMode = searchModes[retry];

    record({ type: "agent", agent: "Book Research Agent", status: "started", attempt, searchMode });
    try {
      const researchOptions: BookResearchOptions = { mode: searchMode };
      const research = await agents.research(profile, researchOptions);
      successfulResearchAttempts += 1;
      research.queryTerms.forEach((term) => queryTerms.add(term));
      research.failedQueries.forEach((term) => failedQueries.add(term));
      research.candidates.forEach((book) => {
        if (!retrievedCandidates.has(book.id)) retrievedCandidates.set(book.id, book);
        if (isSuitableCandidate(profile, book) && !candidates.has(book.id)) candidates.set(book.id, book);
      });

      record({
        type: "agent",
        agent: "Book Research Agent",
        status: "completed",
        attempt,
        searchMode,
        candidateCount: research.candidates.length,
        suitableBookCount: candidates.size,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Agent failed.";
      failedQueries.add(`${searchMode} search attempt ${attempt}`);
      record({
        type: "agent",
        agent: "Book Research Agent",
        status: "failed",
        attempt,
        searchMode,
        suitableBookCount: candidates.size,
        error: errorMessage,
      });
    }

    const suitableBookCount = candidates.size;
    if (suitableBookCount >= MINIMUM_CANDIDATES) {
      candidateThresholdMet = true;
      record({
        type: "condition",
        branch: "candidate-availability",
        decision: "continue",
        attempt,
        suitableBookCount,
        required: MINIMUM_CANDIDATES,
      });
      break;
    }

    const decision = retry < MAX_SEARCH_RETRIES ? "retry" : "stop";
    record({
      type: "condition",
      branch: "candidate-availability",
      decision,
      attempt,
      suitableBookCount,
      required: MINIMUM_CANDIDATES,
    });
    if (decision === "stop") break;
  }

  if (!candidateThresholdMet) {
    record({ type: "agent", agent: "Book Analysis Agent", status: "skipped" });
    skippedQualityBranch(record, candidates.size);
    record({ type: "agent", agent: "Recommendation Agent", status: "skipped" });

    return {
      status: successfulResearchAttempts === 0 ? "research_unavailable" : "insufficient_candidates",
      message: successfulResearchAttempts === 0
        ? "Google Books could not be reached. Please try again later."
        : "Fewer than five suitable books were found after two search retries.",
      profile,
      source: "Google Books",
      queryTerms: [...queryTerms],
      retryCount: Math.max(0, researchAttempts - 1),
      candidateCount: retrievedCandidates.size,
      suitableBookCount: candidates.size,
      failedQueries: [...failedQueries],
      recommendations: [],
      executionTrace,
    };
  }

  let analyses: BookAnalysisResult[];
  record({ type: "agent", agent: "Book Analysis Agent", status: "started" });
  try {
    analyses = agents.analyze(profile, [...candidates.values()]);
    record({
      type: "agent",
      agent: "Book Analysis Agent",
      status: "completed",
      candidateCount: analyses.length,
    });
  } catch (error) {
    record({
      type: "agent",
      agent: "Book Analysis Agent",
      status: "failed",
      error: error instanceof Error ? error.message : "Agent failed.",
    });
    throw new WorkflowExecutionError(error, executionTrace);
  }

  let qualifying = qualifyingBooks(analyses);
  const strictDecision = qualifying.length >= MINIMUM_QUALIFYING_BOOKS ? "continue" : "relax";
  record({
    type: "condition",
    branch: "score-threshold",
    evaluation: "strict",
    decision: strictDecision,
    scoredBookCount: analyses.length,
    qualifyingBookCount: qualifying.length,
    required: MINIMUM_QUALIFYING_BOOKS,
    scoreThreshold: MINIMUM_SCORE,
  });

  if (strictDecision === "relax") {
    const relaxedFilters = [
      ...(profile.maxPages !== null ? ["maxPages"] : []),
      ...(profile.minRating !== null ? ["minRating"] : []),
    ];
    const relaxedProfile: ReaderProfile = { ...profile, maxPages: null, minRating: null };

    record({ type: "agent", agent: "Book Analysis Agent", status: "started", relaxedFilters });
    try {
      analyses = agents.analyze(relaxedProfile, [...candidates.values()]);
      record({
        type: "agent",
        agent: "Book Analysis Agent",
        status: "completed",
        candidateCount: analyses.length,
        relaxedFilters,
      });
    } catch (error) {
      record({
        type: "agent",
        agent: "Book Analysis Agent",
        status: "failed",
        relaxedFilters,
        error: error instanceof Error ? error.message : "Agent failed.",
      });
      throw new WorkflowExecutionError(error, executionTrace);
    }

    qualifying = qualifyingBooks(analyses);
    const relaxedDecision = qualifying.length >= MINIMUM_QUALIFYING_BOOKS ? "continue" : "stop";
    record({
      type: "condition",
      branch: "score-threshold",
      evaluation: "relaxed",
      decision: relaxedDecision,
      scoredBookCount: analyses.length,
      qualifyingBookCount: qualifying.length,
      required: MINIMUM_QUALIFYING_BOOKS,
      scoreThreshold: MINIMUM_SCORE,
    });

    if (relaxedDecision === "stop") {
      record({ type: "agent", agent: "Recommendation Agent", status: "skipped" });
      return {
        status: "insufficient_scores",
        message: "Fewer than three books reached the 0.65 score threshold after relaxing maximum-page and minimum-rating filters.",
        profile,
        source: "Google Books",
        queryTerms: [...queryTerms],
        retryCount: Math.max(0, researchAttempts - 1),
        candidateCount: retrievedCandidates.size,
        suitableBookCount: candidates.size,
        failedQueries: [...failedQueries],
        recommendations: [],
        executionTrace,
      };
    }
  }

  let recommendations: BookRecommendation[];
  record({ type: "agent", agent: "Recommendation Agent", status: "started" });
  try {
    recommendations = await agents.recommend(profile, qualifying);
    record({
      type: "agent",
      agent: "Recommendation Agent",
      status: "completed",
      recommendationCount: recommendations.length,
    });
  } catch (error) {
    record({
      type: "agent",
      agent: "Recommendation Agent",
      status: "failed",
      error: error instanceof Error ? error.message : "Agent failed.",
    });
    throw new WorkflowExecutionError(error, executionTrace);
  }

  return {
    status: "completed",
    profile,
    source: "Google Books",
    queryTerms: [...queryTerms],
    retryCount: Math.max(0, researchAttempts - 1),
    candidateCount: candidates.size,
    suitableBookCount: candidates.size,
    failedQueries: [...failedQueries],
    recommendations,
    executionTrace,
  };
}