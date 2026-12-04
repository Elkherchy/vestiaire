"use client";

import { Waves } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { nombreFr } from "@/lib/format";

/** Relie la fiche à un spot d'Écume : le contexte du jour s'ajoute à la page. */
export function SpotChoix(props: { spots: { id: string; nom: string; ville: string; eauC: number | null }[]; actuel: string | null; chemin: string }) {
  const router = useRouter();
  const id = useId();
  if (!props.spots.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm">
      <Waves aria-hidden="true" className="size-4 text-accent-ink" />
      <label htmlFor={id} className="font-medium">
        Vous partez surfer ? Spot Écume :
      </label>
      <select
        id={id}
        value={props.actuel ?? ""}
        onChange={(e) => router.push(e.target.value ? `${props.chemin}?spot=${e.target.value}` : props.chemin, { scroll: false })}
        className="min-h-10 max-w-full rounded-full border border-line-strong bg-canvas px-3"
      >
        <option value="">Aucun spot</option>
        {props.spots.map((s) => (
          <option key={s.id} value={s.id}>
            {s.nom} ({s.ville}){s.eauC !== null ? ` · eau ${nombreFr(s.eauC)} °C` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}
