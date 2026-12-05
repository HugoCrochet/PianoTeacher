import { List, Row } from "@/components/layout/page";
import type { Genre } from "./domain/catalog-search";
import { gridMethod, parseGrid } from "./domain/grids";

/** Grille d'un morceau (une case par mesure) et méthode pour la travailler selon le style. */
export function GridCard({ grid, genre }: { grid: string; genre: Genre }) {
  const bars = parseGrid(grid);
  if (bars.length === 0) return null;
  const method = gridMethod(genre);
  return (
    <div className="max-w-[760px]">
      <ol aria-label="Grille, mesure par mesure" className="flex list-none flex-wrap gap-2">
        {bars.map((bar, i) => (
          <li
            key={i}
            className="min-w-[72px] rounded-2xl border-[1.5px] border-line px-4 py-3 text-center text-[22px] font-bold"
          >
            <span className="sr-only">Mesure {i + 1} : </span>
            {bar}
          </li>
        ))}
      </ol>
      <p className="mt-5 mb-2 text-[17px] font-bold">Méthode : {method.name}</p>
      <List ordered>
        {method.steps.map((step, i) => (
          <Row key={i} n={i + 1} main={step} />
        ))}
      </List>
    </div>
  );
}
