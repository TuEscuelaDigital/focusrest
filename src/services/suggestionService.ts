import { BREAK_SUGGESTIONS } from "../data/suggestions";
import type {
  BreakSuggestion,
  SuggestionCategory,
} from "../types/suggestions";

export const SUGGESTION_CATEGORIES: SuggestionCategory[] = [
  "STRETCHING",
  "RELAXATION",
  "ACTIVATION",
];

export function getSuggestionsByCategory(
  category: SuggestionCategory,
): BreakSuggestion[] {
  return BREAK_SUGGESTIONS.filter(
    (suggestion) => suggestion.category === category,
  );
}

export function selectBreakSuggestions(
  cycleIndex: number,
  breakStartedAt: number | null | undefined,
): BreakSuggestion[] {
  const stableSeed = cycleIndex + Math.floor((breakStartedAt ?? 0) / 60000);

  return SUGGESTION_CATEGORIES.map((category, categoryIndex) => {
    const suggestions = getSuggestionsByCategory(category);

    if (suggestions.length === 0) {
      throw new Error(`Missing break suggestions for category ${category}`);
    }

    const suggestionIndex = positiveModulo(
      stableSeed + categoryIndex,
      suggestions.length,
    );

    return suggestions[suggestionIndex];
  });
}

export function countSuggestionsByCategory(): Record<SuggestionCategory, number> {
  return {
    STRETCHING: getSuggestionsByCategory("STRETCHING").length,
    RELAXATION: getSuggestionsByCategory("RELAXATION").length,
    ACTIVATION: getSuggestionsByCategory("ACTIVATION").length,
  };
}

export function getNextSuggestionCategory(
  currentCategory: SuggestionCategory,
): SuggestionCategory {
  const currentIndex = SUGGESTION_CATEGORIES.indexOf(currentCategory);

  if (currentIndex < 0) {
    return SUGGESTION_CATEGORIES[0];
  }

  return SUGGESTION_CATEGORIES[
    positiveModulo(currentIndex + 1, SUGGESTION_CATEGORIES.length)
  ];
}

function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}
