import type { PieceStatus } from "@/lib/domain/domains";
import { GENRE_LABEL, type Genre } from "./catalog-search";

/**
 * Parcours du répertoire : enchaînements entre pièces et « prochaine pièce conseillée ».
 * Fonctions pures et déterministes (mêmes pièces → mêmes conseils), sans IA.
 * Règles : docs/PRODUCT.md, section Répertoire.
 */

export interface PathPiece {
  id: string;
  title: string;
  level: number | null;
  genre: Genre;
  status: PieceStatus;
  /** Pièce qui vient avant celle-ci. */
  followsId: string | null;
}

/** Au-delà, chaque morceau en cours revient trop rarement : on conseille d'en terminer un. */
export const ACTIVE_COMFORT = 4;
/** Niveau de départ quand rien n'est encore en cours ni terminé. */
const DEFAULT_LEVEL = 2;

export type LevelBasis = "completed" | "active" | "default";

/** Niveau de référence : le plus haut des morceaux terminés, sinon en cours, sinon 2. */
export function referenceLevel(pieces: readonly PathPiece[]): { level: number; basis: LevelBasis } {
  const max = (status: PieceStatus) =>
    Math.max(0, ...pieces.filter((p) => p.status === status && p.level !== null).map((p) => p.level as number));
  const completed = max("completed");
  if (completed > 0) return { level: completed, basis: "completed" };
  const active = max("active");
  if (active > 0) return { level: active, basis: "active" };
  return { level: DEFAULT_LEVEL, basis: "default" };
}

/** Pièce précédente pas encore terminée : celle-ci attend. Null si rien ne la bloque. */
export function blockedBy(piece: PathPiece, byId: ReadonlyMap<string, PathPiece>): PathPiece | null {
  const parent = piece.followsId ? byId.get(piece.followsId) : undefined;
  return parent && parent.status !== "completed" ? parent : null;
}

/** Pièces qui viennent juste après, par titre. */
export function followersOf(id: string, pieces: readonly PathPiece[]): PathPiece[] {
  return pieces.filter((p) => p.followsId === id).sort((a, b) => a.title.localeCompare(b.title, "fr"));
}

/** Vrai si « piece vient après parent » fermerait une boucle (la pièce attendrait sa propre suite). */
export function createsCycle(pieceId: string, parentId: string | null, parentOf: ReadonlyMap<string, string | null>): boolean {
  const seen = new Set<string>();
  for (let current = parentId; current; current = parentOf.get(current) ?? null) {
    if (current === pieceId) return true;
    if (seen.has(current)) return false; // boucle déjà existante ailleurs : pas la nôtre
    seen.add(current);
  }
  return false;
}

export interface Suggestion {
  piece: PathPiece;
  /** Raisons lisibles, la plus importante d'abord. */
  reasons: string[];
}

const BASIS_TEXT: Record<LevelBasis, string> = {
  completed: "tes morceaux terminés",
  active: "tes morceaux en cours",
  default: "ton point de départ",
};

/** 0 : à ta portée, 1 : un peu plus facile, 2 : facile, 3 : non précisé, 4 : plus difficile. */
function fit(level: number | null, ref: number): number {
  if (level === null) return 3;
  if (level === ref || level === ref + 1) return 0;
  if (level === ref - 1) return 1;
  if (level < ref) return 2;
  return 4;
}

/**
 * Prochaines pièces conseillées parmi celles « à découvrir » et non bloquées. Ordre :
 * 1. celles débloquées par une pièce terminée ; 2. difficulté à ta portée (niveau de référence
 * ou un cran au-dessus) ; 3. un genre absent de tes morceaux en cours ; 4. difficulté croissante, titre.
 * Les conseils évitent de répéter un genre tant que d'autres genres conviennent.
 */
export function suggestNext(pieces: readonly PathPiece[], limit = 3): Suggestion[] {
  const byId = new Map(pieces.map((p) => [p.id, p]));
  const ref = referenceLevel(pieces);
  const activeGenres = new Set(pieces.filter((p) => p.status === "active").map((p) => p.genre));

  const ranked = pieces
    .filter((p) => p.status === "to_discover" && !blockedBy(p, byId))
    .map((p) => {
      const parent = p.followsId ? byId.get(p.followsId) : undefined;
      const unlocked = parent?.status === "completed";
      return { p, parent, unlocked, fit: fit(p.level, ref.level), fresh: !activeGenres.has(p.genre) };
    })
    .sort(
      (a, b) =>
        Number(b.unlocked) - Number(a.unlocked) ||
        a.fit - b.fit ||
        Number(b.fresh) - Number(a.fresh) ||
        (a.p.level ?? 99) - (b.p.level ?? 99) ||
        a.p.title.localeCompare(b.p.title, "fr") ||
        a.p.id.localeCompare(b.p.id),
    );

  // Variété : on prend d'abord un seul conseil par genre, puis on complète si besoin.
  const picked: typeof ranked = [];
  const genres = new Set<Genre>();
  for (const r of ranked) {
    if (picked.length >= limit) break;
    if (!genres.has(r.p.genre) || r.unlocked) {
      picked.push(r);
      genres.add(r.p.genre);
    }
  }
  for (const r of ranked) {
    if (picked.length >= limit) break;
    if (!picked.includes(r)) picked.push(r);
  }
  // Remet dans l'ordre du classement après le tri par variété.
  picked.sort((a, b) => ranked.indexOf(a) - ranked.indexOf(b));

  return picked.map(({ p, parent, unlocked, fit: f, fresh }) => {
    const reasons: string[] = [];
    if (unlocked && parent) reasons.push(`La suite de « ${parent.title} », que tu as terminé.`);
    if (f === 0) {
      reasons.push(
        p.level === ref.level
          ? `Même difficulté que ${BASIS_TEXT[ref.basis]} (${ref.level} sur 5).`
          : `Un cran au-dessus de ${BASIS_TEXT[ref.basis]} (${p.level} sur 5).`,
      );
    } else if (f === 1 || f === 2) {
      reasons.push(`Plus facile (${p.level} sur 5) : idéal pour déchiffrer vite et prendre confiance.`);
    } else if (f === 3) {
      reasons.push("Difficulté non précisée : écoute-la pour la situer.");
    } else {
      reasons.push(`Plus difficile (${p.level} sur 5) : un objectif à plus long terme.`);
    }
    if (fresh && activeGenres.size > 0) reasons.push(`Change de couleur : aucun morceau « ${GENRE_LABEL[p.genre]} » en cours.`);
    const next = followersOf(p.id, pieces)[0];
    if (next) reasons.push(`Elle prépare « ${next.title} ».`);
    return { piece: p, reasons };
  });
}
