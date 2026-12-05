"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FileText, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ScoreReader } from "@/features/repertoire/score-reader";

/**
 * Partition d'un morceau, ouverte d'un geste pendant la séance.
 * S'affiche en plein écran par-dessus la séance, qui reste montée : minuteur et métronome
 * continuent. Le PDF passe par la route `/repertoire/[id]/partition`, qui signe une URL
 * à la demande (pas d'URL expirée si la partition est ouverte tard dans la tâche).
 * Une fois chargée, la partition reste en mémoire : la rouvrir est instantané.
 */
export function SessionScore({ pieceId, title }: { pieceId: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const href = `/repertoire/${pieceId}/partition`;

  useEffect(() => {
    if (!open) return;
    const opener = openerRef.current;
    closeRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        className={buttonVariants({ variant: "outline", size: "md" })}
        aria-haspopup="dialog"
        onClick={() => {
          setLoaded(true);
          setOpen(true);
        }}
      >
        <FileText size={18} aria-hidden />
        Partition
      </button>
      {loaded
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`Partition : ${title}`}
              hidden={!open}
              className="fixed inset-0 z-50 overflow-y-auto bg-bg px-4 pt-4 md:px-8"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="truncate text-[19px] font-bold">{title}</p>
                <button
                  ref={closeRef}
                  type="button"
                  className={buttonVariants({ variant: "primary", size: "md", className: "shrink-0" })}
                  onClick={() => setOpen(false)}
                >
                  <X size={18} aria-hidden />
                  Revenir à la séance
                </button>
              </div>
              <ScoreReader url={href} fallbackHref={href} />
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
