import gamesFixture from "@/data/generated/games.json";
import feedbackFixture from "@/data/generated/feedback.json";
import { describe, expect, it } from "vitest";
import { filterFeedback, filterGames } from "@/lib/filters";
import { parseFeedback, parseGames } from "@/lib/data-schema";
import type { FeedbackFilters, GameFilters } from "@/lib/types";

const games = parseGames(gamesFixture);
const feedback = parseFeedback(feedbackFixture);

const noGameFilters: GameFilters = {
  types: [],
  typeMode: "OR",
  platforms: [],
  modes: [],
  priceTiers: [],
  ageRatings: [],
  yearFrom: null,
  yearTo: null,
  playtimeMin: null,
  playtimeMax: null,
  languages: [],
  accessibilityFeatures: [],
};

const noFeedbackFilters: FeedbackFilters = {
  categories: [],
  sentiments: [],
  topics: [],
  gameIds: [],
  platforms: [],
  fromDate: "",
  toDate: "",
  minHelpfulVotes: null,
};

describe("game filters", () => {
  it("combines type, platform, mode, price, age, year, playtime, language, and accessibility", () => {
    const game = games.find((entry) => entry.id === "g01");
    expect(game).toBeDefined();
    if (!game) throw new Error("Expected g01 fixture to exist.");

    const results = filterGames(games, {
      ...noGameFilters,
      types: [game.primary_type],
      platforms: [game.platforms[0]],
      modes: [game.modes[0]],
      priceTiers: [game.price_tier],
      ageRatings: [game.age_rating],
      yearFrom: game.release_year,
      yearTo: game.release_year,
      playtimeMin: game.playtime_hours,
      playtimeMax: game.playtime_hours,
      languages: [game.languages[0]],
      accessibilityFeatures: [game.accessibility_features[0]],
    });

    expect(results.map((entry) => entry.id)).toContain(game.id);
    expect(
      results.every(
        (entry) =>
          entry.primary_type === game.primary_type &&
          entry.platforms.includes(game.platforms[0]) &&
          entry.modes.includes(game.modes[0]) &&
          entry.price_tier === game.price_tier &&
          entry.age_rating === game.age_rating &&
          entry.release_year === game.release_year &&
          entry.playtime_hours === game.playtime_hours &&
          entry.languages.includes(game.languages[0]) &&
          entry.accessibility_features.includes(
            game.accessibility_features[0],
          ),
      ),
    ).toBe(true);
  });

  it("requires every selected game type in AND mode", () => {
    const game = games.find((entry) => entry.secondary_types.length > 0);
    expect(game).toBeDefined();
    if (!game) throw new Error("Expected a game with secondary types.");

    const types = [game.primary_type, game.secondary_types[0]];
    const results = filterGames(games, {
      ...noGameFilters,
      types,
      typeMode: "AND",
    });

    expect(results.map((entry) => entry.id)).toContain(game.id);
    expect(
      results.every((entry) =>
        types.every((type) =>
          [entry.primary_type, ...entry.secondary_types].includes(type),
        ),
      ),
    ).toBe(true);
  });

  it("returns an empty result when the combined constraints cannot match", () => {
    expect(
      filterGames(games, {
        ...noGameFilters,
        yearFrom: 2035,
        yearTo: 2035,
        types: ["not-a-catalog-type"],
      }),
    ).toEqual([]);
  });
});

describe("feedback filters", () => {
  it("combines category, sentiment, topic, game, platform, date, and helpful votes", () => {
    const target = feedback.find((entry) => entry.id === "fb019");
    expect(target).toBeDefined();
    if (!target) throw new Error("Expected fb019 fixture to exist.");

    const results = filterFeedback(feedback, {
      ...noFeedbackFilters,
      categories: [target.gold_label],
      sentiments: [target.sentiment],
      topics: [target.topic],
      gameIds: [target.game_id],
      platforms: [target.platform],
      fromDate: target.timestamp.slice(0, 10),
      toDate: target.timestamp.slice(0, 10),
      minHelpfulVotes: target.helpful_votes,
    });

    expect(results.map((entry) => entry.id)).toEqual([target.id]);
  });

  it("returns an empty result for a date outside the fixture range", () => {
    expect(
      filterFeedback(feedback, {
        ...noFeedbackFilters,
        fromDate: "2099-01-01",
        toDate: "2099-12-31",
      }),
    ).toEqual([]);
  });
});
