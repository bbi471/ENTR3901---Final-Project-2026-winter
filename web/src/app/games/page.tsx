import gamesFixture from "@/data/generated/games.json";
import { GameBrowser } from "@/components/GameBrowser";
import { parseGames } from "@/lib/data-schema";

export default function GamesPage() {
  const games = parseGames(gamesFixture);
  return (
    <div>
      <header className="page-heading">
        <div className="eyebrow">Synthetic catalog · 48 games</div>
        <h1>Find games to research.</h1>
        <p className="lede">
          Filter across 32 fictional types. All catalog values are test
          fixtures, not current store listings or official classifications.
        </p>
      </header>
      <GameBrowser games={games} />
    </div>
  );
}
