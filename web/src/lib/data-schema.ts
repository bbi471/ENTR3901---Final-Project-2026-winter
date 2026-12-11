import { z } from "zod";
import { feedbackCategories } from "@/lib/types";
import type { FeedbackItem, GameRecord } from "@/lib/types";

const gameSchema = z.object({
  id: z.string(),
  data_label: z.literal("synthetic fixture"),
  synthetic: z.literal(true),
  title: z.string(),
  primary_type: z.string(),
  secondary_types: z.array(z.string()).max(3),
  platforms: z.array(z.string()),
  modes: z.array(z.string()),
  player_count: z.string(),
  art_style: z.string(),
  price_tier: z.string(),
  age_rating: z.enum(["E", "E10+", "T", "M"]),
  release_year: z.number().int(),
  playtime_hours: z.number().nonnegative(),
  languages: z.array(z.string()),
  accessibility_features: z.array(z.string()),
  monetization: z.string(),
  price: z.number().nonnegative(),
  user_rating: z.number().min(0).max(10),
  rating_count: z.number().int().nonnegative(),
  developers: z.array(z.string()),
  keywords: z.array(z.string()),
  genres: z.array(z.string()),
  short_description: z.string(),
});

const feedbackSchema = z.object({
  id: z.string(),
  game_id: z.string(),
  source: z.string().startsWith("synthetic_"),
  text: z.string().min(1),
  language: z.string(),
  helpful_votes: z.number().int().nonnegative(),
  timestamp: z.string().datetime(),
  platform: z.string(),
  synthetic: z.literal(true),
  gold_label: z.enum(feedbackCategories),
  secondary_label: z.enum(feedbackCategories).nullable(),
  topic: z.enum([
    "gameplay",
    "performance",
    "pricing",
    "story",
    "multiplayer",
    "accessibility",
    "content",
    "community",
  ]),
  sentiment: z.enum(["positive", "neutral", "negative", "mixed"]),
});

export function parseGames(value: unknown): GameRecord[] {
  return z.array(gameSchema).parse(value);
}

export function parseFeedback(value: unknown): FeedbackItem[] {
  return z.array(feedbackSchema).parse(value);
}
