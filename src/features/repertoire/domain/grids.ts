import type { Genre } from "./catalog-search";

/**
 * Grilles d'accords des morceaux et méthode pour les travailler selon le style.
 * Une grille s'écrit mesure par mesure, séparées par « | » : « Ré m | Fa | Sol m | La ».
 * Fonctions pures ; les consignes sont rédigées pour ce projet.
 */

export const GRID_MAX_LENGTH = 300;
export const GRID_MAX_BARS = 32;

/** « Ré m |Fa||  Sol m | La » → ["Ré m", "Fa", "Sol m", "La"]. Mesures vides ignorées. */
export function parseGrid(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split("|")
    .map((bar) => bar.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, GRID_MAX_BARS);
}

/** Forme enregistrée : mesures séparées par « | », null si vide. */
export function normalizeGrid(text: string | null | undefined): string | null {
  const bars = parseGrid(text);
  return bars.length > 0 ? bars.join(" | ") : null;
}

export type GridMethodKind = "montuno" | "comping" | "basic";

export interface GridMethod {
  kind: GridMethodKind;
  name: string;
  steps: readonly string[];
}

const METHODS: Record<GridMethodKind, GridMethod> = {
  montuno: {
    kind: "montuno",
    name: "Montuno",
    steps: [
      "Frappe la clave 2-3 dans les mains en comptant à voix haute, jusqu’à ce qu’elle tourne toute seule.",
      "Main gauche seule, le tumbao : la basse anticipe l’accord suivant sur le « et » du 2, puis sur le 4, et se tient.",
      "Main droite seule sur le premier accord : notes de l’accord en octaves brisées, en croches qui tombent à côté du temps, au métronome lent.",
      "Garde le même motif et change seulement les notes à chaque accord de la grille.",
      "Mains ensemble, quatre tours de grille sans t’arrêter. Si ça tient, +4 BPM.",
    ],
  },
  comping: {
    kind: "comping",
    name: "Accompagnement jazz et tango",
    steps: [
      "Main gauche : la fondamentale de chaque accord sur le 1, en disant le nom de l’accord.",
      "Ajoute la tierce et la septième (voicing « shell ») et passe d’un accord au suivant par le plus petit mouvement.",
      "Rythme : en jazz, le Charleston (sur le 1 et le « et » du 2) ; en tango, les quatre temps marqués, puis la síncopa (1, « et » du 2, 4).",
      "Main droite : une phrase courte sur les notes de l’accord, en laissant des silences.",
      "Boucle la grille quatre fois ; ralentis plutôt que de t’arrêter.",
    ],
  },
  basic: {
    kind: "basic",
    name: "Jouer la grille",
    steps: [
      "Accords plaqués, un par mesure, en disant leur nom.",
      "Main gauche en arpège, main droite sur la mélodie ou les notes de l’accord.",
      "Boucle la grille quatre fois sans t’arrêter.",
    ],
  },
};

/** Méthode adaptée au genre du morceau. */
export function gridMethod(genre: Genre): GridMethod {
  if (genre === "cuban") return METHODS.montuno;
  if (genre === "jazz") return METHODS.comping;
  return METHODS.basic;
}
