import { feedbackCategories } from "@/lib/types";
import type { FeedbackCategory } from "@/lib/types";

export type EvaluationResult = {
  total: number;
  correct: number;
  accuracy: number;
  perClass: Array<{
    category: FeedbackCategory;
    precision: number;
    recall: number;
    f1: number;
    support: number;
  }>;
  confusionMatrix: number[][];
};

export function evaluateClassifier(
  actual: FeedbackCategory[],
  predicted: FeedbackCategory[],
): EvaluationResult {
  if (actual.length !== predicted.length) {
    throw new Error("Actual and predicted label arrays must have equal lengths.");
  }

  const confusionMatrix = feedbackCategories.map(() =>
    feedbackCategories.map(() => 0),
  );
  let correct = 0;

  actual.forEach((label, index) => {
    const actualIndex = feedbackCategories.indexOf(label);
    const predictedIndex = feedbackCategories.indexOf(predicted[index]);
    confusionMatrix[actualIndex][predictedIndex] += 1;
    if (label === predicted[index]) correct += 1;
  });

  const perClass = feedbackCategories.map((category, classIndex) => {
    const truePositive = confusionMatrix[classIndex][classIndex];
    const support = confusionMatrix[classIndex].reduce(
      (sum, value) => sum + value,
      0,
    );
    const predictedCount = confusionMatrix.reduce(
      (sum, row) => sum + row[classIndex],
      0,
    );
    const precision = predictedCount === 0 ? 0 : truePositive / predictedCount;
    const recall = support === 0 ? 0 : truePositive / support;
    const f1 =
      precision + recall === 0
        ? 0
        : (2 * precision * recall) / (precision + recall);

    return { category, precision, recall, f1, support };
  });

  return {
    total: actual.length,
    correct,
    accuracy: actual.length === 0 ? 0 : correct / actual.length,
    perClass,
    confusionMatrix,
  };
}
