import { describe, expect, it } from "vitest";
import { GRID_MAX_BARS, gridMethod, normalizeGrid, parseGrid } from "./grids";

describe("grilles d'accords", () => {
  it("découpe les mesures et ignore les vides", () => {
    expect(parseGrid("Ré m |Fa||  Sol  m | La ")).toEqual(["Ré m", "Fa", "Sol m", "La"]);
    expect(parseGrid("")).toEqual([]);
    expect(parseGrid(null)).toEqual([]);
    expect(parseGrid(" | | ")).toEqual([]);
    expect(parseGrid(Array.from({ length: 40 }, () => "Do").join("|"))).toHaveLength(GRID_MAX_BARS);
  });

  it("normalise la forme enregistrée", () => {
    expect(normalizeGrid("La m7|Ré 9")).toBe("La m7 | Ré 9");
    expect(normalizeGrid("   ")).toBeNull();
  });

  it("choisit la méthode selon le genre", () => {
    expect(gridMethod("cuban").kind).toBe("montuno");
    expect(gridMethod("jazz").kind).toBe("comping");
    expect(gridMethod("film").kind).toBe("basic");
    expect(gridMethod("romantic").steps.length).toBeGreaterThan(0);
  });
});
