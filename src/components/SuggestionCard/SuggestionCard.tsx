import type { BreakSuggestion } from "../../types/suggestions";

type SuggestionCardProps = {
  suggestion: BreakSuggestion;
};

const CATEGORY_LABELS: Record<BreakSuggestion["category"], string> = {
  STRETCHING: "Recuperación activa",
  RELAXATION: "Reinicio consciente",
  ACTIVATION: "Recuperar energía",
};

const CATEGORY_MARKERS: Record<BreakSuggestion["category"], string> = {
  STRETCHING: "+",
  RELAXATION: "~",
  ACTIVATION: "^",
};

export function SuggestionCard({ suggestion }: SuggestionCardProps) {
  return (
    <article className="fr-card relative flex min-h-[clamp(190px,32vh,272px)] w-full flex-col items-center justify-center overflow-hidden rounded-xl p-[clamp(20px,4vh,40px)] text-center shadow-2xl shadow-black/25">
      <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-[var(--fr-mint)]/50 via-[var(--fr-mint)] to-[var(--fr-mint)]/50" />
      <div className="mb-[clamp(12px,2.5vh,24px)] flex items-center gap-3">
        <span className="text-[clamp(20px,3vh,24px)] font-semibold leading-none text-[var(--fr-mint)]">
          {CATEGORY_MARKERS[suggestion.category]}
        </span>
        <h2 className="text-[clamp(20px,3.2vh,24px)] font-medium leading-8 text-[var(--fr-text)]">
          {CATEGORY_LABELS[suggestion.category]}
        </h2>
      </div>
      <h3 className="mb-2 text-[clamp(16px,2.4vh,18px)] font-semibold leading-7 text-[var(--fr-mint)]">
        {suggestion.title}
      </h3>
      <p className="fr-muted-strong max-w-md text-[clamp(14px,2.1vh,16px)] leading-6">
        {suggestion.description}
      </p>
    </article>
  );
}
