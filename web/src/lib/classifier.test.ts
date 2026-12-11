import { describe, expect, it } from "vitest";
import {
  classifyWithRules,
  criticVerifiesEvidence,
  parseAgentOutputOrFallback,
  routeFeedback,
} from "@/lib/classifier";
import { evaluateClassifier } from "@/lib/evaluation";

describe("structured feedback classifier", () => {
  const text = "I had a crash while loading the game.";

  it("validates agent output and the Critic confirms the evidence substring", () => {
    const raw = JSON.stringify({
      category: "complaint",
      secondary_category: null,
      confidence: 0.91,
      sentiment: "negative",
      topic: "performance",
      needs_reply: true,
      evidence: "I had a crash",
    });
    const result = parseAgentOutputOrFallback(text, raw);

    expect(result.category).toBe("complaint");
    expect(criticVerifiesEvidence(text, result.evidence)).toBe(true);
  });

  it("falls back to rules for malformed, invalid, or fabricated-evidence output", () => {
    const expected = classifyWithRules(text);
    expect(parseAgentOutputOrFallback(text, "{not-json")).toEqual(expected);
    expect(
      parseAgentOutputOrFallback(
        text,
        JSON.stringify({
          category: "spam",
          secondary_category: null,
          confidence: 0.8,
          sentiment: "negative",
          topic: "performance",
          needs_reply: true,
          evidence: "crash",
        }),
      ),
    ).toEqual(expected);
    expect(
      parseAgentOutputOrFallback(
        text,
        JSON.stringify({
          category: "complaint",
          secondary_category: null,
          confidence: 0.8,
          sentiment: "negative",
          topic: "performance",
          needs_reply: true,
          evidence: "the game erased all progress",
        }),
      ),
    ).toEqual(expected);
  });

  it("routes confidence below 0.6 to review and never auto-posts", () => {
    const result = classifyWithRules(
      "My game crashes on launch; please add a repair option.",
    );
    expect(result.confidence).toBeLessThan(0.6);
    expect(routeFeedback("text", result)).toMatchObject({
      kind: "human_review",
      autoPost: false,
    });
  });

  it("computes per-class metrics and confusion matrix from input labels", () => {
    const metrics = evaluateClassifier(
      ["comment", "question", "complaint"],
      ["comment", "complaint", "complaint"],
    );
    expect(metrics.total).toBe(3);
    expect(metrics.correct).toBe(2);
    expect(metrics.accuracy).toBeCloseTo(2 / 3);
    expect(metrics.confusionMatrix[1][3]).toBe(1);
  });
});
