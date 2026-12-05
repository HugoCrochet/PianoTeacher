import { describe, expect, it } from "vitest";
import { blockedBy, createsCycle, followersOf, referenceLevel, suggestNext, type PathPiece } from "./path";

const piece = (id: string, extra: Partial<PathPiece> = {}): PathPiece => ({
  id,
  title: id,
  level: 3,
  genre: "romantic",
  status: "to_discover",
  followsId: null,
  ...extra,
});

const ids = (pieces: PathPiece[]) => suggestNext(pieces).map((s) => s.piece.id);

describe("niveau de référence", () => {
  it("prend le plus haut des morceaux terminés, sinon en cours, sinon 2", () => {
    expect(referenceLevel([piece("a", { status: "completed", level: 2 }), piece("b", { status: "active", level: 4 })])).toEqual({
      level: 2,
      basis: "completed",
    });
    expect(referenceLevel([piece("b", { status: "active", level: 4 }), piece("c", { status: "active", level: null })])).toEqual({
      level: 4,
      basis: "active",
    });
    expect(referenceLevel([piece("d")])).toEqual({ level: 2, basis: "default" });
  });
});

describe("enchaînements", () => {
  it("une pièce attend que la précédente soit terminée", () => {
    const parent = piece("élégie", { status: "active" });
    const child = piece("prélude", { followsId: "élégie" });
    const byId = new Map([parent, child].map((p) => [p.id, p]));
    expect(blockedBy(child, byId)?.id).toBe("élégie");
    expect(blockedBy(child, new Map([["élégie", { ...parent, status: "completed" as const }]]))).toBeNull();
    // Pièce précédente supprimée : plus rien ne bloque.
    expect(blockedBy(child, new Map())).toBeNull();
    expect(followersOf("élégie", [parent, child]).map((p) => p.id)).toEqual(["prélude"]);
  });

  it("refuse une boucle", () => {
    const parentOf = new Map<string, string | null>([
      ["b", "a"],
      ["c", "b"],
    ]);
    expect(createsCycle("a", "c", parentOf)).toBe(true); // a après c, qui vient après b, après a
    expect(createsCycle("d", "c", parentOf)).toBe(false);
    expect(createsCycle("a", null, parentOf)).toBe(false);
    expect(createsCycle("a", "a", parentOf)).toBe(true);
  });
});

describe("prochaine pièce conseillée", () => {
  it("ne propose que des pièces à découvrir et non bloquées", () => {
    const pieces = [
      piece("en-cours", { status: "active" }),
      piece("bloquée", { followsId: "en-cours" }),
      piece("libre"),
      piece("terminée", { status: "completed" }),
    ];
    expect(ids(pieces)).toEqual(["libre"]);
  });

  it("met d'abord en avant la suite d'une pièce terminée, avec la raison", () => {
    const pieces = [
      piece("menuet", { status: "completed", level: 1, title: "Menuet" }),
      piece("invention", { followsId: "menuet", level: 3, title: "Invention" }),
      piece("autre", { level: 1 }),
    ];
    const [first] = suggestNext(pieces);
    expect(first.piece.id).toBe("invention");
    expect(first.reasons[0]).toBe("La suite de « Menuet », que tu as terminé.");
  });

  it("préfère la difficulté à ta portée, puis un genre absent des morceaux en cours", () => {
    const pieces = [
      piece("actif", { status: "active", level: 3, genre: "romantic" }),
      piece("trop-dur", { level: 5, genre: "cuban" }),
      piece("facile", { level: 1, genre: "cuban" }),
      piece("même-genre", { level: 3, genre: "romantic" }),
      piece("nouveau-genre", { level: 4, genre: "baroque" }),
      piece("sans-niveau", { level: null, genre: "pop" }),
    ];
    expect(ids(pieces)).toEqual(["nouveau-genre", "même-genre", "facile"]);
    const reasons = suggestNext(pieces)[0].reasons;
    expect(reasons).toContain("Un cran au-dessus de tes morceaux en cours (4 sur 5).");
    expect(reasons).toContain("Change de couleur : aucun morceau « Baroque » en cours.");
  });

  it("varie les genres tant que c'est possible", () => {
    const pieces = [
      piece("r1", { level: 2, genre: "romantic" }),
      piece("r2", { level: 2, genre: "romantic" }),
      piece("r3", { level: 2, genre: "romantic" }),
      piece("b1", { level: 2, genre: "baroque" }),
    ];
    expect(ids(pieces)).toEqual(["b1", "r1", "r2"]);
  });

  it("signale ce qu'une pièce prépare et reste déterministe", () => {
    const pieces = [piece("inv", { level: 2, title: "Invention" }), piece("fugue", { followsId: "inv", level: 4, title: "Fugue" })];
    expect(suggestNext(pieces)[0].reasons).toContain("Elle prépare « Fugue ».");
    expect(suggestNext(pieces)).toEqual(suggestNext([...pieces].reverse()));
  });
});
