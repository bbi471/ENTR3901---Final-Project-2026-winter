import { z } from "zod";
import { feedbackCategories } from "@/lib/types";
import type {
  FeedbackCategory,
  FeedbackClassification,
  FeedbackTopic,
} from "@/lib/types";

const topics: FeedbackTopic[] = [
  "gameplay",
  "performance",
  "pricing",
  "story",
  "multiplayer",
  "accessibility",
  "content",
  "community",
];

const agentOutputSchema = z
  .object({
    category: z.enum(feedbackCategories),
    secondary_category: z.enum(feedbackCategories).nullable(),
    confidence: z.number().min(0).max(1),
    sentiment: z.enum(["positive", "neutral", "negative"]),
    topic: z.enum(topics),
    needs_reply: z.boolean(),
    evidence: z.string().min(1),
  })
  .strict()
  .refine(
    (result) =>
      result.secondary_category === null ||
      result.secondary_category !== result.category,
    "A secondary category must differ from the primary category.",
  );

export const feedbackClassifierInstruction = `Classify player feedback. Return only JSON with this exact schema: {"category":"comment|question|suggestion|complaint|critic","secondary_category":null|"comment"|"question"|"suggestion"|"complaint"|"critic","confidence":0-1,"sentiment":"positive|neutral|negative","topic":"gameplay|performance|pricing|story|multiplayer|accessibility|content|community","needs_reply":boolean,"evidence":"an exact substring from the input text"}. Do not invent evidence.`;

const rules: Array<{ topic: FeedbackTopic; pattern: RegExp }> = [
  { topic: "performance", pattern: /\b(crash(?:es)?|lag|frame|loading|stutter)\b/i },
  { topic: "pricing", pattern: /\b(price|charged|cost|payment|purchase)\b/i },
  { topic: "accessibility", pattern: /\b(caption|subtitle|accessib|control|colorblind)\b/i },
  { topic: "multiplayer", pattern: /\b(server|party|matchmaking|disconnect|co-op|multiplayer)\b/i },
  { topic: "story", pattern: /\b(story|plot|character|pacing|ending|narrative)\b/i },
  { topic: "content", pattern: /\b(mission|map|level|content|quest|activity)\b/i },
  { topic: "community", pattern: /\b(community|moderation|chat|forum|players)\b/i },
];

const complaintPattern =
  /\b(i|my|we|our)\b.{0,50}\b(crash(?:es)?|bug|broken|charged|stuck|disconnect|lost|cannot|can't|couldn't|error|problem|issue|not working)\b|\b(crash(?:es)?|bug|broken|charged|stuck|disconnect|lost progress|not working)\b/i;
const questionPattern = /\?|^(how|what|where|when|why|which|can|could|does|do|is|are)\b/i;
const suggestionPattern =
  /\b(please add|should add|could add|would help|suggest|i wish|it would be better|add an optional)\b/i;
const criticPattern =
  /\b(works because|weakens|predictable|repetitive|balance|pacing|design|quality|too easy|too difficult|uninteresting|engaging)\b/i;
const positivePattern = /\b(love|great|excellent|beautiful|helpful|enjoy|fun|clear|responsive|lovely)\b/i;
const negativePattern = /\b(hate|bad|awful|broken|crash(?:es)?|bug|stuck|charged|lost|frustrating|weakens|predictable|repetitive)\b/i;

function chooseTopic(text: string): FeedbackTopic {
  return rules.find(({ pattern }) => pattern.test(text))?.topic ?? "gameplay";
}

function sentimentFor(text: string): FeedbackClassification["sentiment"] {
  const positive = positivePattern.test(text);
  const negative = negativePattern.test(text);
  if (positive === negative) return "neutral";
  return positive ? "positive" : "negative";
}

export function classifyWithRules(text: string): FeedbackClassification {
  const normalized = text.trim();
  if (!normalized) throw new Error("Feedback text cannot be empty.");

  const isComplaint = complaintPattern.test(normalized);
  const isQuestion = questionPattern.test(normalized);
  const isSuggestion = suggestionPattern.test(normalized);
  const isCritic = criticPattern.test(normalized);

  let category: FeedbackCategory = "comment";
  let secondaryCategory: FeedbackCategory | null = null;
  if (isComplaint) {
    category = "complaint";
    if (isSuggestion) secondaryCategory = "suggestion";
    else if (isQuestion) secondaryCategory = "question";
  } else if (isQuestion) {
    category = "question";
    if (isSuggestion) secondaryCategory = "suggestion";
  } else if (isSuggestion) {
    category = "suggestion";
  } else if (isCritic) {
    category = "critic";
  }

  const wordCount = normalized.split(/\s+/).length;
  const confidence =
    secondaryCategory !== null
      ? 0.54
      : wordCount < 4
        ? 0.48
        : category === "comment"
          ? 0.66
          : 0.78;

  return {
    category,
    secondary_category: secondaryCategory,
    confidence,
    sentiment: sentimentFor(normalized),
    topic: chooseTopic(normalized),
    needs_reply: category === "question" || category === "complaint",
    evidence: normalized.slice(0, 160),
  };
}

export function criticVerifiesEvidence(text: string, evidence: string): boolean {
  return evidence.length > 0 && text.includes(evidence);
}

export function parseAgentOutputOrFallback(
  text: string,
  rawOutput: string,
): FeedbackClassification {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawOutput);
  } catch (error) {
    if (error instanceof SyntaxError) return classifyWithRules(text);
    throw error;
  }

  const result = agentOutputSchema.safeParse(parsed);
  if (!result.success || !criticVerifiesEvidence(text, result.data.evidence)) {
    return classifyWithRules(text);
  }
  return result.data;
}

export async function runFeedbackClassifierAgent(
  text: string,
  generateCandidate?: (instruction: string, input: string) => Promise<string>,
): Promise<FeedbackClassification> {
  if (!generateCandidate) return classifyWithRules(text);
  const rawOutput = await generateCandidate(feedbackClassifierInstruction, text);
  return parseAgentOutputOrFallback(text, rawOutput);
}

export type FeedbackRoute =
  | { kind: "human_review"; reason: string; autoPost: false }
  | {
      kind: "draft_answer";
      answer: string;
      faq_candidate: string;
      autoPost: false;
    }
  | {
      kind: "complaint_triage";
      issue_summary: string;
      severity: string;
      response_draft: string;
      autoPost: false;
    }
  | {
      kind: "idea_card";
      title: string;
      effort: string;
      impact: string;
      autoPost: false;
    }
  | {
      kind: "critique";
      summary: string;
      content_angle: string;
      autoPost: false;
    }
  | { kind: "engagement_idea"; idea: string; autoPost: false };

export function routeFeedback(
  text: string,
  result: FeedbackClassification,
): FeedbackRoute {
  if (result.confidence < 0.6) {
    return {
      kind: "human_review",
      reason: "Low confidence or mixed signals require a person to review.",
      autoPost: false,
    };
  }

  switch (result.category) {
    case "question":
      return {
        kind: "draft_answer",
        answer:
          "Draft an answer using verified game information; this text alone is not enough to assert a product fact.",
        faq_candidate: text.slice(0, 120),
        autoPost: false,
      };
    case "complaint":
      return {
        kind: "complaint_triage",
        issue_summary: text.slice(0, 160),
        severity: "Unverified — human triage required.",
        response_draft:
          "Thanks for reporting this. Please use the studio’s support channel and do not share account details publicly.",
        autoPost: false,
      };
    case "suggestion":
      return {
        kind: "idea_card",
        title: text.slice(0, 120),
        effort: "Estimate required.",
        impact: "Estimate required.",
        autoPost: false,
      };
    case "critic":
      return {
        kind: "critique",
        summary: text.slice(0, 160),
        content_angle:
          "Show the design choice and its trade-off without presenting this judgment as a confirmed defect.",
        autoPost: false,
      };
    case "comment":
      return {
        kind: "engagement_idea",
        idea:
          "Draft an optional, spoiler-safe prompt related to the observation; a person must approve it.",
        autoPost: false,
      };
  }
}
