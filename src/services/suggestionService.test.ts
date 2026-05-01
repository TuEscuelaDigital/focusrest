import { describe, expect, it } from "vitest";
import {
  countSuggestionsByCategory,
  getNextSuggestionCategory,
  selectBreakSuggestions,
} from "./suggestionService";

describe("suggestionService", () => {
  it("has the required number of suggestions per category", () => {
    expect(countSuggestionsByCategory()).toEqual({
      STRETCHING: 6,
      RELAXATION: 6,
      ACTIVATION: 8,
    });
  });

  it("selects one suggestion for each required category", () => {
    const suggestions = selectBreakSuggestions(2, 1_770_000_000_000);

    expect(suggestions).toHaveLength(3);
    expect(suggestions.map((suggestion) => suggestion.category)).toEqual([
      "STRETCHING",
      "RELAXATION",
      "ACTIVATION",
    ]);
  });

  it("keeps the selection stable for the same break", () => {
    const firstSelection = selectBreakSuggestions(3, 1_770_000_000_000);
    const secondSelection = selectBreakSuggestions(3, 1_770_000_000_000);

    expect(secondSelection).toEqual(firstSelection);
  });

  it("cycles through suggestion categories in display order", () => {
    expect(getNextSuggestionCategory("STRETCHING")).toBe("RELAXATION");
    expect(getNextSuggestionCategory("RELAXATION")).toBe("ACTIVATION");
    expect(getNextSuggestionCategory("ACTIVATION")).toBe("STRETCHING");
  });
});
