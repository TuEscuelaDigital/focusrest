export type SuggestionCategory =
  | "STRETCHING"
  | "RELAXATION"
  | "ACTIVATION";

export type BreakSuggestion = {
  id: string;
  category: SuggestionCategory;
  title: string;
  description: string;
  intensity: "LOW" | "MEDIUM";
};
