import type {
  FeedbackFilters,
  FeedbackItem,
  GameFilters,
  GameRecord,
} from "@/lib/types";

const intersects = (selected: string[], available: string[]) =>
  selected.length === 0 || selected.some((value) => available.includes(value));

export function filterGames(
  games: GameRecord[],
  filters: GameFilters,
): GameRecord[] {
  return games.filter((game) => {
    const gameTypes = [game.primary_type, ...game.secondary_types];
    const matchesTypes =
      filters.types.length === 0 ||
      (filters.typeMode === "AND"
        ? filters.types.every((type) => gameTypes.includes(type))
        : filters.types.some((type) => gameTypes.includes(type)));

    return (
      matchesTypes &&
      intersects(filters.platforms, game.platforms) &&
      intersects(filters.modes, game.modes) &&
      intersects(filters.priceTiers, [game.price_tier]) &&
      intersects(filters.ageRatings, [game.age_rating]) &&
      (filters.yearFrom === null || game.release_year >= filters.yearFrom) &&
      (filters.yearTo === null || game.release_year <= filters.yearTo) &&
      (filters.playtimeMin === null ||
        game.playtime_hours >= filters.playtimeMin) &&
      (filters.playtimeMax === null ||
        game.playtime_hours <= filters.playtimeMax) &&
      intersects(filters.languages, game.languages) &&
      intersects(
        filters.accessibilityFeatures,
        game.accessibility_features,
      )
    );
  });
}

export function filterFeedback(
  items: FeedbackItem[],
  filters: FeedbackFilters,
): FeedbackItem[] {
  return items.filter((item) => {
    const date = item.timestamp.slice(0, 10);
    return (
      intersects(filters.categories, [item.gold_label]) &&
      intersects(filters.sentiments, [item.sentiment]) &&
      intersects(filters.topics, [item.topic]) &&
      intersects(filters.gameIds, [item.game_id]) &&
      intersects(filters.platforms, [item.platform]) &&
      (!filters.fromDate || date >= filters.fromDate) &&
      (!filters.toDate || date <= filters.toDate) &&
      (filters.minHelpfulVotes === null ||
        item.helpful_votes >= filters.minHelpfulVotes)
    );
  });
}
