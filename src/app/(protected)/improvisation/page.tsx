import type { Metadata } from "next";
import Link from "next/link";
import { Shuffle } from "lucide-react";
import { BackLink, List, PageHead, Row, Screen, SectionTitle } from "@/components/layout/page";
import { parseGrid } from "@/features/repertoire/domain/grids";
import { loadKeyStatuses } from "@/features/curriculum/server/keys";
import { ImprovDraw } from "@/features/practice/improv-draw";
import { getContext } from "@/features/profile/server/profile";

export const metadata: Metadata = { title: "Tirage d’improvisation" };

export default async function ImprovisationDrawPage() {
  const { supabase } = await getContext();
  const [statuses, withGrid] = await Promise.all([
    loadKeyStatuses(supabase),
    supabase.from("user_repertoire").select("id, title, chord_grid").not("chord_grid", "is", null).order("title"),
  ]);
  const grids = (withGrid.data ?? []).map((p) => ({ id: p.id, title: p.title, bars: parseGrid(p.chord_grid) }));
  return (
    <Screen>
      <BackLink href="/exercices" label="Exercices" />
      <PageHead
        icon={Shuffle}
        tint="peach"
        title="Tirage d’improvisation"
        subtitle="Une tonalité et 3 ou 4 accords au hasard. Boucle la progression et invente par-dessus."
      />
      <ImprovDraw statuses={statuses} />
      {grids.length > 0 ? (
        <>
          <SectionTitle>Grilles de tes morceaux</SectionTitle>
          <p className="mb-3 max-w-[760px] text-[17px] text-ink-2">Improvise sur une vraie grille, avec la méthode adaptée au style.</p>
          <List>
            {grids.map((g) => (
              <Row
                key={g.id}
                main={
                  <Link href={`/repertoire/${g.id}`} className="block py-0.5 underline-offset-4 hover:underline">
                    {g.title}
                  </Link>
                }
                detail={g.bars.join(" | ")}
              />
            ))}
          </List>
        </>
      ) : null}
    </Screen>
  );
}
