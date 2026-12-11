"use client";

import { useMemo, useState } from "react";
import { filterGames } from "@/lib/filters";
import type { GameFilters, GameRecord } from "@/lib/types";

const blankFilters: GameFilters = {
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

function unique(values: string[]): string[] {
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function CheckGroup({
  label,
  values,
  selected,
  onChange,
}: {
  label: string;
  values: string[];
  selected: string[];
  onChange: (value: string, checked: boolean) => void;
}) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="check-grid">
        {values.map((value) => (
          <label className="check-option" key={value}>
            <input
              type="checkbox"
              checked={selected.includes(value)}
              onChange={(event) => onChange(value, event.target.checked)}
            />
            <span>{value}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function toggleValue(
  current: string[],
  value: string,
  checked: boolean,
): string[] {
  return checked
    ? [...current, value]
    : current.filter((entry) => entry !== value);
}

function numberValue(value: string): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function GameBrowser({ games }: { games: GameRecord[] }) {
  const [filters, setFilters] = useState<GameFilters>(blankFilters);
  const results = useMemo(() => filterGames(games, filters), [games, filters]);
  const types = unique(
    games.flatMap((game) => [game.primary_type, ...game.secondary_types]),
  );
  const platforms = unique(games.flatMap((game) => game.platforms));
  const modes = unique(games.flatMap((game) => game.modes));
  const priceTiers = unique(games.map((game) => game.price_tier));
  const ageRatings = unique(games.map((game) => game.age_rating));
  const languages = unique(games.flatMap((game) => game.languages));
  const accessibilityFeatures = unique(
    games.flatMap((game) => game.accessibility_features),
  );

  function setNumber(
    key: "yearFrom" | "yearTo" | "playtimeMin" | "playtimeMax",
    value: string,
  ) {
    setFilters((current) => ({ ...current, [key]: numberValue(value) }));
  }

  return (
    <div className="grid">
      <section className="card" aria-labelledby="filter-title">
        <h2 id="filter-title">Filters</h2>
        <p className="hint">
          Filters combine with AND across facets. Choose OR or AND within game
          types. Empty options do not restrict results.
        </p>
        <CheckGroup
          label="Game type"
          values={types}
          selected={filters.types}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              types: toggleValue(current.types, value, checked),
            }))
          }
        />
        <div className="field">
          <label htmlFor="type-mode">Combine selected types</label>
          <select
            id="type-mode"
            value={filters.typeMode}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                typeMode: event.target.value as "AND" | "OR",
              }))
            }
          >
            <option value="OR">OR · match any selected type</option>
            <option value="AND">AND · require every selected type</option>
          </select>
        </div>
        <CheckGroup
          label="Platform"
          values={platforms}
          selected={filters.platforms}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              platforms: toggleValue(current.platforms, value, checked),
            }))
          }
        />
        <CheckGroup
          label="Mode"
          values={modes}
          selected={filters.modes}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              modes: toggleValue(current.modes, value, checked),
            }))
          }
        />
        <CheckGroup
          label="Price tier"
          values={priceTiers}
          selected={filters.priceTiers}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              priceTiers: toggleValue(current.priceTiers, value, checked),
            }))
          }
        />
        <CheckGroup
          label="Age rating"
          values={ageRatings}
          selected={filters.ageRatings}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              ageRatings: toggleValue(current.ageRatings, value, checked),
            }))
          }
        />
        <div className="grid">
          <div className="field">
            <label htmlFor="year-from">Release year from</label>
            <input
              id="year-from"
              type="number"
              min="1970"
              max="2035"
              value={filters.yearFrom ?? ""}
              onChange={(event) => setNumber("yearFrom", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="year-to">Release year to</label>
            <input
              id="year-to"
              type="number"
              min="1970"
              max="2035"
              value={filters.yearTo ?? ""}
              onChange={(event) => setNumber("yearTo", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="playtime-min">Playtime minimum (hours)</label>
            <input
              id="playtime-min"
              type="number"
              min="0"
              value={filters.playtimeMin ?? ""}
              onChange={(event) =>
                setNumber("playtimeMin", event.target.value)
              }
            />
          </div>
          <div className="field">
            <label htmlFor="playtime-max">Playtime maximum (hours)</label>
            <input
              id="playtime-max"
              type="number"
              min="0"
              value={filters.playtimeMax ?? ""}
              onChange={(event) =>
                setNumber("playtimeMax", event.target.value)
              }
            />
          </div>
        </div>
        <CheckGroup
          label="Language"
          values={languages}
          selected={filters.languages}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              languages: toggleValue(current.languages, value, checked),
            }))
          }
        />
        <CheckGroup
          label="Accessibility features"
          values={accessibilityFeatures}
          selected={filters.accessibilityFeatures}
          onChange={(value, checked) =>
            setFilters((current) => ({
              ...current,
              accessibilityFeatures: toggleValue(
                current.accessibilityFeatures,
                value,
                checked,
              ),
            }))
          }
        />
        {filters.yearFrom !== null &&
          filters.yearTo !== null &&
          filters.yearFrom > filters.yearTo && (
            <p className="alert error" role="alert">
              Start year must be on or before end year.
            </p>
          )}
        {filters.playtimeMin !== null &&
          filters.playtimeMax !== null &&
          filters.playtimeMin > filters.playtimeMax && (
            <p className="alert error" role="alert">
              Minimum playtime must not exceed maximum.
            </p>
          )}
        <div className="actions">
          <button
            className="button secondary"
            type="button"
            onClick={() => setFilters(blankFilters)}
          >
            Clear all
          </button>
        </div>
      </section>

      <section aria-labelledby="results-title">
        <div className="card">
          <div className="eyebrow">Synthetic fixture · not live</div>
          <h2 id="results-title">Results · {results.length} of {games.length}</h2>
          <p className="hint">Catalog ratings and all metadata are fictional test values.</p>
          {results.length === 0 ? (
            <div className="empty" role="status">
              <strong>No fixture games match those filters.</strong>
              <p>
                Remove one type, widen the year or playtime range, or clear a
                platform, language, or accessibility filter.
              </p>
            </div>
          ) : (
            <div className="stack">
              {results.map((game) => {
                const typesForGame = [
                  game.primary_type,
                  ...game.secondary_types,
                ];
                const contentScore =
                  filters.types.length === 0
                    ? null
                    : Math.round(
                        (filters.types.filter((type) =>
                          typesForGame.includes(type),
                        ).length /
                          filters.types.length) *
                          100,
                      );
                return (
                  <article className="card soft" key={game.id}>
                    <div className="eyebrow">{game.primary_type}</div>
                    <h3>{game.title}</h3>
                    <p>{game.short_description}</p>
                    <p className="hint">
                      {game.platforms.join(" · ")} · {game.age_rating} ·{" "}
                      {game.release_year} · {game.playtime_hours} h ·{" "}
                      ${game.price.toFixed(2)}
                    </p>
                    <div className="score-grid">
                      <div className="score" title="Selected game types appearing in this catalog record divided by selected types.">
                        <b>{contentScore === null ? "—" : `${contentScore}%`}</b>
                        <small>Content match</small>
                      </div>
                      <div className="score" title="No scored review fixture is available for this catalog record.">
                        <b>Unavailable</b>
                        <small>Sentiment match</small>
                      </div>
                      <div className="score" title="Synthetic catalog user rating multiplied by 10; not an objective quality score.">
                        <b>{Math.round(game.user_rating * 10)}</b>
                        <small>Quality</small>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
