import { beforeEach, describe, expect, it, vi } from "vitest";

const { createCompletion } = vi.hoisted(() => ({ createCompletion: vi.fn() }));

vi.mock("../openai", () => ({
  getOpenAIClient: () => ({ chat: { completions: { create: createCompletion } } }),
  OPENAI_MODEL: "test-model",
}));

import { runReaderProfileAgent } from "./reader-profile-agent";
import { AgentError } from "./types";

describe("Reader Profile Agent", () => {
  beforeEach(() => createCompletion.mockReset());

  it("extracts preferences and bounds values to the declared output", async () => {
    createCompletion.mockResolvedValueOnce({
      choices: [{ message: { content: JSON.stringify({
        genres: ["Fantasy", "Fantasy", 42],
        themes: ["found family"],
        language: " English ",
        maxPages: 480,
        minRating: 4.2,
      }) } }],
    });

    await expect(runReaderProfileAgent("Fantasy with found family, under 480 pages, English, rated at least 4.2"))
      .resolves.toEqual({
        genres: ["Fantasy"],
        themes: ["found family"],
        language: "English",
        maxPages: 480,
        minRating: 4.2,
      });
  });

  it("returns an agent error for malformed model output", async () => {
    createCompletion.mockResolvedValueOnce({ choices: [{ message: { content: "not-json" } }] });
    await expect(runReaderProfileAgent("A short mystery novel"))
      .rejects.toBeInstanceOf(AgentError);
  });
});