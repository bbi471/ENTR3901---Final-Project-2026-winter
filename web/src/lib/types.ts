export const feedbackCategories = [
  "comment",
  "question",
  "suggestion",
  "complaint",
  "critic",
] as const;

export type FeedbackCategory = (typeof feedbackCategories)[number];
export type FeedbackSentiment = "positive" | "neutral" | "negative" | "mixed";
export type FeedbackTopic =
  | "gameplay"
  | "performance"
  | "pricing"
  | "story"
  | "multiplayer"
  | "accessibility"
  | "content"
  | "community";

export type FeedbackClassification = {
  category: FeedbackCategory;
  secondary_category: FeedbackCategory | null;
  confidence: number;
  sentiment: "positive" | "neutral" | "negative";
  topic: FeedbackTopic;
  needs_reply: boolean;
  evidence: string;
};

export type FeedbackItem = {
  id: string;
  game_id: string;
  source: string;
  text: string;
  language: string;
  helpful_votes: number;
  timestamp: string;
  platform: string;
  synthetic: true;
  gold_label: FeedbackCategory;
  secondary_label: FeedbackCategory | null;
  topic: FeedbackTopic;
  sentiment: FeedbackSentiment;
};

export type GameRecord = {
  id: string;
  data_label: "synthetic fixture";
  synthetic: true;
  title: string;
  primary_type: string;
  secondary_types: string[];
  platforms: string[];
  modes: string[];
  player_count: string;
  art_style: string;
  price_tier: string;
  age_rating: "E" | "E10+" | "T" | "M";
  release_year: number;
  playtime_hours: number;
  languages: string[];
  accessibility_features: string[];
  monetization: string;
  price: number;
  user_rating: number;
  rating_count: number;
  developers: string[];
  keywords: string[];
  genres: string[];
  short_description: string;
};

export type GameFilters = {
  types: string[];
  typeMode: "AND" | "OR";
  platforms: string[];
  modes: string[];
  priceTiers: string[];
  ageRatings: string[];
  yearFrom: number | null;
  yearTo: number | null;
  playtimeMin: number | null;
  playtimeMax: number | null;
  languages: string[];
  accessibilityFeatures: string[];
};

export type FeedbackFilters = {
  categories: FeedbackCategory[];
  sentiments: FeedbackSentiment[];
  topics: FeedbackTopic[];
  gameIds: string[];
  platforms: string[];
  fromDate: string;
  toDate: string;
  minHelpfulVotes: number | null;
};
