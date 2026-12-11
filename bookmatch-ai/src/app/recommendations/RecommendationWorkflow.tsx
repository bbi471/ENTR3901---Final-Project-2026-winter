"use client";

import { useState, type FormEvent } from "react";
import type { BookRecommendation } from "@/lib/agents/recommendation-agent";
import type { RecommendationWorkflowResult, WorkflowExecutionRecord } from "@/lib/agents/run-recommendation-workflow";
import AuthenticatedHeader from "@/components/auth/AuthenticatedHeader";

type WorkflowStreamEvent =
  | { event: "progress"; record: WorkflowExecutionRecord }
  | { event: "result"; result: RecommendationWorkflowResult }
  | { event: "error"; error: string; executionTrace?: WorkflowExecutionRecord[] };

function progressTitle(record: WorkflowExecutionRecord) {
  if (record.type === "agent") {
    const attempt = record.attempt ? ` · search ${record.attempt}` : "";
    return `${record.agent}${attempt}`;
  }
  return record.branch === "candidate-availability" ? "Candidate check" : `Score check · ${record.evaluation}`;
}

function progressDescription(record: WorkflowExecutionRecord) {
  if (record.type === "agent") {
    if (record.status === "started") return record.searchMode ? `Searching with ${record.searchMode} terms.` : "Working on your request.";
    if (record.status === "failed") return record.error ?? "This step could not be completed.";
    if (record.status === "skipped") return "Skipped because an earlier condition was not met.";
    if (record.agent === "Book Research Agent") return `${record.suitableBookCount ?? 0} suitable books found so far.`;
    if (record.agent === "Book Analysis Agent") return `${record.candidateCount ?? 0} books scored${record.relaxedFilters?.length ? ` after relaxing ${record.relaxedFilters.join(" and ")}` : ""}.`;
    if (record.agent === "Recommendation Agent") return `${record.recommendationCount ?? 0} recommendations prepared.`;
    return "Reader preferences extracted.";
  }

  if (record.branch === "candidate-availability") {
    return `${record.suitableBookCount} suitable books; ${record.required} required. Decision: ${record.decision}.`;
  }
  return `${record.qualifyingBookCount} of ${record.scoredBookCount} books scored at least ${record.scoreThreshold.toFixed(2)}; ${record.required} required. Decision: ${record.decision}.`;
}

function RecommendationCard({
  item,
  index,
  saved,
  saving,
  saveError,
  onSave,
}: {
  item: BookRecommendation;
  index: number;
  saved: boolean;
  saving: boolean;
  saveError?: string;
  onSave: () => void;
}) {
  const { book } = item;
  const ratingText = book.averageRating === undefined ? "Not rated" : `${book.averageRating} / 5`;
  const ratingCountText = book.ratingsCount === undefined ? "" : ` · ${book.ratingsCount.toLocaleString()} ratings`;

  return (
    <article className="recommendation-card">
      <div className="recommendation-cover">
        {book.coverImage ? (
          <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" />
        ) : (
          <div className="book-cover-missing" aria-label="Cover image unavailable"><span>Cover unavailable</span></div>
        )}
      </div>
      <div className="recommendation-content">
        <div className="recommendation-card-topline">
          <span className="recommendation-rank">{String(index + 1).padStart(2, "0")}</span>
          <span className="recommendation-score">{Math.round(book.score * 100)}% match</span>
        </div>
        {book.categories?.length ? <p className="book-category">{book.categories.join(" · ")}</p> : null}
        <h2>{book.title}</h2>
        <p className="recommendation-author">{book.authors?.length ? book.authors.join(", ") : "Author not listed"}</p>
        <p className="recommendation-rating">Google Books rating: {ratingText}{ratingCountText}</p>
        <div className="recommendation-explanation">
          <p className="explanation-label">Why it fits</p>
          <p>{item.explanation}</p>
        </div>
        {saveError ? <p className="save-error" role="alert">{saveError}</p> : null}
        <button className="save-book-button" type="button" onClick={onSave} disabled={saved || saving}>
          {saved ? "Saved to My Library" : saving ? "Saving..." : "Save to My Library"}
        </button>
      </div>
    </article>
  );
}

export default function RecommendationWorkflow() {
  const [requestText, setRequestText] = useState("");
  const [genre, setGenre] = useState("");
  const [minimumRating, setMinimumRating] = useState("");
  const [maximumPages, setMaximumPages] = useState("");
  const [isWorking, setIsWorking] = useState(false);
  const [workflow, setWorkflow] = useState<RecommendationWorkflowResult | null>(null);
  const [progress, setProgress] = useState<WorkflowExecutionRecord[]>([]);
  const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savingIds, setSavingIds] = useState<string[]>([]);
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedRequest = requestText.trim();
    if (!trimmedRequest) return;

    const requestParts = [trimmedRequest];
    if (genre) requestParts.push(`I prefer the ${genre} genre.`);
    if (minimumRating) requestParts.push(`Only include books rated at least ${minimumRating} out of 5.`);
    if (maximumPages) requestParts.push(`Keep books at or below ${maximumPages} pages.`);

    setIsWorking(true);
    setWorkflow(null);
    setProgress([]);
    setError("");

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ request: requestParts.join("\n") }),
      });

      if (!response.ok) {
        const payload = await response.json() as { error?: string };
        throw new Error(payload.error || "The recommendation service could not be reached.");
      }

      if (!response.body) throw new Error("The recommendation service returned an empty response.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const streamState: { result?: RecommendationWorkflowResult; error?: string } = {};

      const consumeLine = (line: string) => {
        if (!line.trim()) return;
        const event = JSON.parse(line) as WorkflowStreamEvent;
        if (event.event === "progress") {
          setProgress((current) => [...current, event.record]);
        } else if (event.event === "result") {
          streamState.result = event.result;
        } else {
          streamState.error = event.error;
          if (event.executionTrace) setProgress(event.executionTrace);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        lines.forEach(consumeLine);
        if (done) break;
      }
      if (buffer.trim()) consumeLine(buffer);
      if (streamState.error) throw new Error(streamState.error);
      const finalResult = streamState.result;
      if (!finalResult) throw new Error("The recommendation workflow ended without a result.");
      setWorkflow(finalResult);
      if (finalResult.status !== "completed") setError(finalResult.message ?? "No suitable books were found. Try adjusting your request.");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Something went wrong. Please try again.");
    } finally {
      setIsWorking(false);
    }
  }

  async function saveBook(item: BookRecommendation) {
    const bookId = item.book.id;
    setSaveErrors((current) => ({ ...current, [bookId]: "" }));
    setSavingIds((current) => [...current, bookId]);

    try {
      const response = await fetch("/api/library", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ book: item.book, explanation: item.explanation }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error || "This book could not be saved.");
      setSavedIds((current) => current.includes(bookId) ? current : [...current, bookId]);
    } catch (saveError) {
      setSaveErrors((current) => ({
        ...current,
        [bookId]: saveError instanceof Error ? saveError.message : "This book could not be saved.",
      }));
    } finally {
      setSavingIds((current) => current.filter((id) => id !== bookId));
    }
  }

  return (
    <>
      <AuthenticatedHeader active="recommendations" />
      <main className="home-main search-page ai-recommendation-page">
        <section className="search-heading ai-page-heading">
          <p className="eyebrow">A reading list shaped around you</p>
          <h1>AI recommendations</h1>
          <p>Describe the kind of book you want. Real Google Books records are scored against your preferences.</p>
        </section>

        <form className="recommendation-request-form" onSubmit={handleSubmit}>
          <label className="request-description-field">
            What are you in the mood to read?
            <textarea
              value={requestText}
              onChange={(event) => setRequestText(event.target.value)}
              placeholder="A thoughtful fantasy with found family, hopeful tone, and a satisfying ending..."
              maxLength={2500}
              required
              rows={4}
            />
          </label>
          <div className="recommendation-filters">
            <label>
              Genre
              <select value={genre} onChange={(event) => setGenre(event.target.value)}>
                <option value="">Any genre</option>
                <option>Fantasy</option>
                <option>Mystery</option>
                <option>Science Fiction</option>
                <option>Romance</option>
                <option>Historical Fiction</option>
                <option>Horror</option>
                <option>Literary Fiction</option>
                <option>Biography</option>
                <option>History</option>
                <option>Self-Help</option>
              </select>
            </label>
            <label>
              Minimum rating
              <select value={minimumRating} onChange={(event) => setMinimumRating(event.target.value)}>
                <option value="">Any rating</option>
                <option value="3.5">3.5 and up</option>
                <option value="4">4.0 and up</option>
                <option value="4.5">4.5 and up</option>
              </select>
            </label>
            <label>
              Maximum pages
              <input
                type="number"
                min={1}
                max={3000}
                step={25}
                value={maximumPages}
                onChange={(event) => setMaximumPages(event.target.value)}
                placeholder="No limit"
              />
            </label>
          </div>
          <div className="recommendation-form-footer">
            <p>Recommendations use Google Books metadata and verified preference matches.</p>
            <button className="recommend-button" type="submit" disabled={isWorking || !requestText.trim()}>
              {isWorking ? <><span className="loading-mark" aria-hidden="true" /> Working...</> : "Recommend books"}
            </button>
          </div>
        </form>

        {error ? <p className="workflow-error" role="alert">{error}</p> : null}

        {progress.length > 0 ? (
          <details className="workflow-progress-panel" open={isWorking || undefined}>
            <summary>{isWorking ? "Agents are working" : "Workflow activity"}<span>{progress.length} events</span></summary>
            <ol className="workflow-progress-list" aria-live="polite" aria-relevant="additions">
              {progress.map((record, index) => {
                const status = record.type === "agent" ? record.status : record.decision;
                return (
                  <li className={`workflow-progress-event progress-${status}`} key={`${index}-${record.type}`}>
                    <span className="progress-marker" aria-hidden="true" />
                    <div>
                      <strong>{progressTitle(record)}</strong>
                      <p>{progressDescription(record)}</p>
                    </div>
                    <span className="progress-status">{status}</span>
                  </li>
                );
              })}
            </ol>
          </details>
        ) : null}

        {workflow?.status === "completed" ? (
          <section className="recommendation-results" aria-labelledby="recommendation-results-title">
            <div className="recommendation-results-heading">
              <div>
                <p className="eyebrow">Matched to your request</p>
                <h2 id="recommendation-results-title">Your recommendations</h2>
              </div>
              <p>{workflow.recommendations.length} books · {workflow.suitableBookCount} suitable candidates</p>
            </div>
            {workflow.recommendations.length ? (
              <div className="recommendation-grid">
                {workflow.recommendations.map((item, index) => (
                  <RecommendationCard
                    key={item.book.id}
                    item={item}
                    index={index}
                    saved={savedIds.includes(item.book.id)}
                    saving={savingIds.includes(item.book.id)}
                    saveError={saveErrors[item.book.id]}
                    onSave={() => saveBook(item)}
                  />
                ))}
              </div>
            ) : <p className="workflow-empty">No recommendations were returned. Try broadening your request or filters.</p>}
            <p className="results-source">Book details and ratings from Google Books. Match scores are calculated from the selected preferences.</p>
          </section>
        ) : null}
      </main>
    </>
  );
}