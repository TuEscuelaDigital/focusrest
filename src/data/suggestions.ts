import type { BreakSuggestion } from "../types/suggestions";

export const BREAK_SUGGESTIONS = [
  {
    id: "stretching-neck-shoulders",
    category: "STRETCHING",
    title: "Cuello y hombros",
    description:
      "Mové lentamente el cuello hacia ambos lados y soltá los hombros durante 45 segundos.",
    intensity: "LOW",
  },
  {
    id: "stretching-chest-opening",
    category: "STRETCHING",
    title: "Apertura de pecho",
    description:
      "Entrelazá las manos detrás de la espalda y abrí el pecho con respiración cómoda.",
    intensity: "LOW",
  },
  {
    id: "stretching-back-extension",
    category: "STRETCHING",
    title: "Espalda alta",
    description:
      "Llevá los brazos al frente, redondeá suavemente la espalda y respirá profundo tres veces.",
    intensity: "LOW",
  },
  {
    id: "stretching-hip-flexors",
    category: "STRETCHING",
    title: "Flexores de cadera",
    description:
      "De pie, llevá una pierna atrás y estirá suavemente la parte frontal de la cadera.",
    intensity: "LOW",
  },
  {
    id: "stretching-side-body",
    category: "STRETCHING",
    title: "Laterales del torso",
    description:
      "Elevá un brazo e incliná el torso hacia el lado contrario con movimientos lentos.",
    intensity: "LOW",
  },
  {
    id: "stretching-hamstrings",
    category: "STRETCHING",
    title: "Piernas posteriores",
    description:
      "Apoyá un talón adelante y acercá el torso apenas, sin forzar la espalda ni la rodilla.",
    intensity: "LOW",
  },
  {
    id: "relaxation-deep-breathing",
    category: "RELAXATION",
    title: "Respiración profunda",
    description:
      "Cerrá los ojos y hacé 5 respiraciones lentas, dejando que los hombros bajen.",
    intensity: "LOW",
  },
  {
    id: "relaxation-visual-rest",
    category: "RELAXATION",
    title: "Descanso visual",
    description:
      "Mirá un punto lejano durante 60 segundos para descansar la vista de la pantalla.",
    intensity: "LOW",
  },
  {
    id: "relaxation-444",
    category: "RELAXATION",
    title: "Respiración 4-4-4",
    description:
      "Inhalá 4 segundos, sostené 4 segundos y exhalá 4 segundos, sin apurarte.",
    intensity: "LOW",
  },
  {
    id: "relaxation-jaw-hands",
    category: "RELAXATION",
    title: "Mandíbula y manos",
    description:
      "Aflojá la mandíbula, separá apenas los dientes y soltá la tensión de las manos.",
    intensity: "LOW",
  },
  {
    id: "relaxation-body-scan",
    category: "RELAXATION",
    title: "Chequeo corporal",
    description:
      "Recorré mentalmente cuello, hombros, espalda y piernas, soltando tensión al exhalar.",
    intensity: "LOW",
  },
  {
    id: "relaxation-slow-exhale",
    category: "RELAXATION",
    title: "Exhalación lenta",
    description:
      "Respirá normal y alargá cada exhalación unos segundos para bajar el ritmo.",
    intensity: "LOW",
  },
  {
    id: "activation-soft-squats",
    category: "ACTIVATION",
    title: "Sentadillas suaves",
    description:
      "Hacé 2 series de 10 a 15 sentadillas lentas, sin forzar la postura.",
    intensity: "MEDIUM",
  },
  {
    id: "activation-assisted-lunges",
    category: "ACTIVATION",
    title: "Estocadas asistidas",
    description:
      "Apoyate en una silla o pared y hacé 8 estocadas suaves por pierna.",
    intensity: "MEDIUM",
  },
  {
    id: "activation-short-walk",
    category: "ACTIVATION",
    title: "Caminata breve",
    description:
      "Caminá durante 3 a 5 minutos para romper la quietud y activar piernas.",
    intensity: "LOW",
  },
  {
    id: "activation-march-in-place",
    category: "ACTIVATION",
    title: "Marcha en el lugar",
    description:
      "Elevá rodillas suavemente durante 60 segundos, manteniendo respiración cómoda.",
    intensity: "MEDIUM",
  },
  {
    id: "activation-heel-raises",
    category: "ACTIVATION",
    title: "Elevación de talones",
    description:
      "Subí y bajá talones 20 veces para activar pantorrillas con control.",
    intensity: "LOW",
  },
  {
    id: "activation-hip-mobility",
    category: "ACTIVATION",
    title: "Movilidad de cadera",
    description:
      "Hacé círculos suaves de cadera durante un minuto, sin buscar rango máximo.",
    intensity: "LOW",
  },
  {
    id: "activation-sit-to-stand",
    category: "ACTIVATION",
    title: "Sentarse y levantarse",
    description:
      "Levantate y sentate de la silla 10 veces, con control y sin impulso.",
    intensity: "MEDIUM",
  },
  {
    id: "activation-toe-heel",
    category: "ACTIVATION",
    title: "Punta y talón",
    description:
      "Alterná punta y talón durante 60 segundos para activar piernas de forma suave.",
    intensity: "LOW",
  },
] satisfies BreakSuggestion[];
