"use client";

import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { filterFeedback } from "@/lib/filters";
import { classifyWithRules, routeFeedback } from "@/lib/classifier";
import { feedbackCategories } from "@/lib/types";
import type {
  FeedbackCategory,
  FeedbackFilters,
  FeedbackItem,
  FeedbackSentiment,
  FeedbackTopic,
} from "@/lib/types";
import type { EvaluationResult } from "@/lib/evaluation";

type ClassifiedItem = {
  item: FeedbackItem;
  prediction: ReturnType<typeof classifyWithRules>;
};

const blankFilters: FeedbackFilters = {
  categories: [],
  sentiments: [],
  topics: [],
  gameIds: [],
  platforms: [],
  fromDate: "",
  toDate: "",
  minHelpfulVotes: null,
};

const topicLabels: FeedbackTopic[] = [
  "gameplay",
  "performance",
  "pricing",
  "story",
  "multiplayer",
  "accessibility",
  "content",
  "community",
];
const sentiments: FeedbackSentiment[] = [
  "positive",
  "neutral",
  "negative",
  "mixed",
];

function unique(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function retainAllowed<T extends string>(
  values: string[],
  allowed: readonly T[],
): T[] {
  const allowedValues = new Set<string>(allowed);
  return values.filter((value): value is T => allowedValues.has(value));
}

function MultiSelect({
  label,
  values,
  selected,
  onChange,
}: {
  label: string;
  values: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <div className="field">
      <label>{label}</label>
      <select
        aria-label={label}
        multiple
        value={selected}
        onChange={(event) =>
          onChange(
            [...event.currentTarget.selectedOptions].map(
              (option) => option.value,
            ),
          )
        }
      >
        {values.map((value) => (
          <option key={value} value={value}>{value}</option>
        ))}
      </select>
      <small>Use Ctrl or Command to select multiple values.</small>
    </div>
  );
}

function routeLabel(
  text: string,
  result: ReturnType<typeof classifyWithRules>,
): string {
  const route = routeFeedback(text, result);
  switch (route.kind) {
    case "human_review":
      return "Human review queue · nothing posted";
    case "draft_answer":
      return "Draft answer + FAQ candidate · not sent";
    case "complaint_triage":
      return "Issue summary + response draft · unverified";
    case "idea_card":
      return "Idea card · effort and impact estimates required";
    case "critique":
      return "Critique summary + content angle · draft";
    case "engagement_idea":
      return "Engagement idea · approval required";
  }
}

function labelIcon(label: FeedbackCategory): string {
  switch (label) {
    case "comment": return "🗨";
    case "question": return "?";
    case "suggestion": return "💡";
    case "complaint": return "⚠";
    case "critic": return "✎";
  }
}

function formatMetric(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function FeedbackDashboard({
  rows,
  evaluation,
}: {
  rows: ClassifiedItem[];
  evaluation: EvaluationResult;
}) {
  const [filters, setFilters] = useState<FeedbackFilters>(blankFilters);
  const [visibleCount, setVisibleCount] = useState(30);
  const [sampleText, setSampleText] = useState("");
  const [sampleResult, setSampleResult] =
    useState<ReturnType<typeof classifyWithRules> | null>(null);
  const [sampleError, setSampleError] = useState("");
  const items = useMemo(() => rows.map((row) => row.item), [rows]);
  const rowsById = useMemo(
    () => new Map(rows.map((row) => [row.item.id, row])),
    [rows],
  );
  const filtered = useMemo(
    () => filterFeedback(items, filters),
    [items, filters],
  );
  const countByLabel = useMemo(
    () =>
      items.reduce<Record<FeedbackCategory, number>>(
        (counts, item) => {
          counts[item.gold_label] += 1;
          return counts;
        },
        { comment: 0, question: 0, suggestion: 0, complaint: 0, critic: 0 },
      ),
    [items],
  );
  const dates = items.map((item) => item.timestamp.slice(0, 10)).sort();
  const games = unique(items.map((item) => item.game_id));
  const platforms = unique(items.map((item) => item.platform));

  function update<K extends keyof FeedbackFilters>(
    key: K,
    value: FeedbackFilters[K],
  ) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function runSample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sampleText.trim()) {
      setSampleError("Enter feedback text before classifying.");
      setSampleResult(null);
      return;
    }
    setSampleError("");
    setSampleResult(classifyWithRules(sampleText));
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="chip-row">
          <span className="badge fixture">Synthetic fixture · not live</span>
          <span className="badge">Rule-based fallback active</span>
          <span className="badge">{items.length} evaluated records</span>
        </div>
        <h2 style={{ marginTop: 16 }}>Classifier evaluation</h2>
        <p className="hint">
          Metrics below are computed at request time by running the current
          classifier against each record’s <code>gold_label</code>. This is a
          synthetic fixture evaluation, not production model performance.
        </p>
        <div className="metric-grid">
          <div className="metric"><strong>{evaluation.total}</strong><span>Evaluated records</span></div>
          <div className="metric"><strong>{evaluation.correct}</strong><span>Correct primary labels</span></div>
          <div className="metric"><strong>{formatMetric(evaluation.accuracy)}</strong><span>Accuracy</span></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th><th>Support</th></tr></thead>
            <tbody>
              {evaluation.perClass.map((metric) => (
                <tr key={metric.category}>
                  <td>{labelIcon(metric.category)} {metric.category}</td>
                  <td>{formatMetric(metric.precision)}</td>
                  <td>{formatMetric(metric.recall)}</td>
                  <td>{formatMetric(metric.f1)}</td>
                  <td>{metric.support}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 style={{ marginTop: 22 }}>Confusion matrix · actual rows × predicted columns</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Actual \ predicted</th>{feedbackCategories.map((label) => <th key={label}>{label}</th>)}</tr>
            </thead>
            <tbody>
              {evaluation.confusionMatrix.map((row, index) => (
                <tr key={feedbackCategories[index]}>
                  <th>{feedbackCategories[index]}</th>
                  {row.map((count, column) => (
                    <td key={feedbackCategories[column]}>{count}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Feedback categories</h2>
        <div className="chip-row">
          {feedbackCategories.map((category) => (
            <span className="category-chip" key={category} title={
              category === "comment" ? "An observation or reaction with no request and no problem."
                : category === "question" ? "Asks for information or help."
                  : category === "suggestion" ? "Proposes a change, feature or improvement."
                    : category === "complaint" ? "Reports a concrete problem the author experienced (bug, crash, price, server, monetization)."
                      : "A reasoned judgment of quality or design (story, balance, pacing), positive or negative, not tied to a personal problem."
            }>
              {labelIcon(category)} {category} · {countByLabel[category]}
            </span>
          ))}
        </div>
        <p className="hint">
          Each chip combines icon and text; color is never the only label.
        </p>
      </section>

      <div className="grid">
        <section className="card">
          <h2>Filter feedback</h2>
          <p className="hint">
            Filters combine with AND across facets. Within each multi-select,
            selected values match with OR.
          </p>
          <MultiSelect
            label="Category"
            values={[...feedbackCategories]}
            selected={filters.categories}
            onChange={(value) =>
              update("categories", retainAllowed(value, feedbackCategories))
            }
          />
          <MultiSelect
            label="Sentiment"
            values={sentiments}
            selected={filters.sentiments}
            onChange={(value) =>
              update("sentiments", retainAllowed(value, sentiments))
            }
          />
          <MultiSelect
            label="Topic"
            values={topicLabels}
            selected={filters.topics}
            onChange={(value) =>
              update("topics", retainAllowed(value, topicLabels))
            }
          />
          <MultiSelect
            label="Game"
            values={games}
            selected={filters.gameIds}
            onChange={(value) => update("gameIds", value)}
          />
          <MultiSelect
            label="Platform"
            values={platforms}
            selected={filters.platforms}
            onChange={(value) => update("platforms", value)}
          />
          <div className="grid">
            <div className="field">
              <label htmlFor="feedback-from">From</label>
              <input
                id="feedback-from"
                type="date"
                min={dates[0]}
                max={dates.at(-1)}
                value={filters.fromDate}
                onChange={(event) => update("fromDate", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="feedback-to">To</label>
              <input
                id="feedback-to"
                type="date"
                min={dates[0]}
                max={dates.at(-1)}
                value={filters.toDate}
                onChange={(event) => update("toDate", event.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="helpful-votes">Minimum helpful votes</label>
            <input
              id="helpful-votes"
              type="number"
              min="0"
              value={filters.minHelpfulVotes ?? ""}
              onChange={(event) => {
                const value = event.target.value;
                update("minHelpfulVotes", value ? Number(value) : null);
              }}
            />
          </div>
          {filters.fromDate && filters.toDate &&
            filters.fromDate > filters.toDate && (
              <p className="alert error" role="alert">
                Start date must be on or before end date.
              </p>
            )}
          <button
            className="button secondary"
            type="button"
            onClick={() => setFilters(blankFilters)}
          >
            Clear all
          </button>
        </section>

        <section className="card" aria-live="polite">
          <div className="eyebrow">Primary gold label · filtered view</div>
          <h2>Records · {filtered.length} of {items.length}</h2>
          {filtered.length === 0 ? (
            <div className="empty" role="status">
              No feedback matches these filters. Clear one or more filters to
              see more fixture records.
            </div>
          ) : (
            <div>
              {filtered.slice(0, visibleCount).map((item) => {
                const row = rowsById.get(item.id);
                if (!row) return null;
                const { prediction } = row;
                const route = routeFeedback(item.text, prediction);
                return (
                  <article className="feedback-item" key={item.id}>
                    <div className="chip-row">
                      <span className="category-chip">
                        {labelIcon(prediction.category)} {prediction.category}
                      </span>
                      {prediction.secondary_category && (
                        <span className="badge">
                          Possible mixed feedback · {prediction.secondary_category}
                        </span>
                      )}
                      {prediction.confidence < 0.6 && (
                        <span className="badge error">Human review needed</span>
                      )}
                    </div>
                    <p>{item.text}</p>
                    <small className="hint">
                      {item.id} · {item.game_id} · {item.platform} · {item.topic} ·{" "}
                      {item.timestamp.slice(0, 10)} · {item.helpful_votes} helpful
                    </small>
                    <small className="hint">
                      Confidence {(prediction.confidence * 100).toFixed(0)}% ·{" "}
                      {route.kind === "human_review"
                        ? "Human review queue; nothing auto-posted."
                        : routeLabel(item.text, prediction)}
                    </small>
                    <details>
                      <summary>Why this label? Evidence and routing</summary>
                      <blockquote>{prediction.evidence}</blockquote>
                      <p className="hint">
                        Sentiment: {prediction.sentiment} · Topic: {prediction.topic} ·{" "}
                        Reply needed: {prediction.needs_reply ? "yes" : "no"}
                      </p>
                    </details>
                  </article>
                );
              })}
              {filtered.length > visibleCount && (
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => setVisibleCount((count) => count + 30)}
                >
                  Show 30 more
                </button>
              )}
            </div>
          )}
        </section>
      </div>

      <section className="card">
        <h2>Try a feedback classification</h2>
        <p className="hint">
          No external model is configured. This text box runs the validated
          rule-based fallback; candidate agent JSON is validated by the same
          output schema when a model provider is connected.
        </p>
        <form className="field" onSubmit={runSample}>
          <label htmlFor="sample-feedback">Feedback text</label>
          <textarea
            id="sample-feedback"
            rows={3}
            required
            value={sampleText}
            onChange={(event) => setSampleText(event.target.value)}
          />
          {sampleError && <small className="alert error" role="alert">{sampleError}</small>}
          <button className="button" type="submit">Classify feedback</button>
        </form>
        {sampleResult && (
          <div className="card soft" aria-live="polite">
            <p>
              <strong>{labelIcon(sampleResult.category)} {sampleResult.category}</strong>
              {sampleResult.secondary_category
                ? ` · secondary ${sampleResult.secondary_category}`
                : ""}
              {" · "}{(sampleResult.confidence * 100).toFixed(0)}% confidence
            </p>
            <blockquote>{sampleResult.evidence}</blockquote>
            <p>{routeLabel(sampleText, sampleResult)}</p>
          </div>
        )}
      </section>
    </div>
  );
}
