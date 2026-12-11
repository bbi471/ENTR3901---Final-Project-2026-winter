import feedbackFixture from "@/data/generated/feedback.json";
import { FeedbackDashboard } from "@/components/FeedbackDashboard";
import { evaluateClassifier } from "@/lib/evaluation";
import { runFeedbackClassifierAgent } from "@/lib/classifier";
import { parseFeedback } from "@/lib/data-schema";
import { connection } from "next/server";

export const instant = false;

export default async function FeedbackPage() {
  await connection();
  const items = parseFeedback(feedbackFixture);
  const rows = await Promise.all(items.map(async (item) => ({
    item,
    prediction: await runFeedbackClassifierAgent(item.text),
  })));
  const evaluation = evaluateClassifier(
    rows.map(({ item }) => item.gold_label),
    rows.map(({ prediction }) => prediction.category),
  );

  return (
    <div>
      <header className="page-heading">
        <div className="eyebrow">Feedback classifier agent · synthetic evaluation</div>
        <h1>Read the feedback, verify the label.</h1>
        <p className="lede">
          Structured categories drive draft routing. The Critic checks the
          evidence quote, and low-confidence items stop for human review.
        </p>
      </header>
      <FeedbackDashboard rows={rows} evaluation={evaluation} />
    </div>
  );
}
