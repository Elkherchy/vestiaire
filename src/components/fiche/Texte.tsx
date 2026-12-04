"use client";

import { Fragment, createContext, useContext, useId, useMemo, type ReactNode } from "react";
import type { GlossaireEntree } from "@/lib/types";

const Glossaire = createContext<{ entrees: GlossaireEntree[]; actif: boolean }>({ entrees: [], actif: false });

export function GlossaireFourni(props: { entrees: GlossaireEntree[]; actif: boolean; children: ReactNode }) {
  const valeur = useMemo(() => ({ entrees: props.entrees, actif: props.actif }), [props.entrees, props.actif]);
  return <Glossaire.Provider value={valeur}>{props.children}</Glossaire.Provider>;
}

const echapper = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Texte de la fiche. En mode débutant, les termes techniques du glossaire deviennent
 * des boutons qui ouvrent leur définition (popover natif : clavier, Échap, clic extérieur).
 * Les retours à la ligne de la fiche sont conservés.
 */
export function Texte({ children, className }: { children: string; className?: string }) {
  const { entrees, actif } = useContext(Glossaire);
  const motif = useMemo(() => {
    const variantes = entrees.flatMap((e) => e.variantes.map((v) => ({ v, e }))).sort((a, b) => b.v.length - a.v.length);
    if (!variantes.length) return null;
    return {
      re: new RegExp(`(?<![\\p{L}\\d])(${variantes.map((x) => echapper(x.v)).join("|")})(?![\\p{L}\\d])`, "giu"),
      trouver: (mot: string) => variantes.find((x) => x.v.toLowerCase() === mot.toLowerCase())?.e,
    };
  }, [entrees]);

  const lignes = children.split("\n");
  const deja = new Set<string>();
  return (
    <span className={className}>
      {lignes.map((ligne, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {actif && motif
            ? ligne.split(motif.re).map((morceau, j) => {
                const entree = j % 2 === 1 ? motif.trouver(morceau) : undefined;
                // Un terme n'est expliqué qu'à sa première apparition dans le bloc.
                if (!entree || deja.has(entree.terme)) return <Fragment key={j}>{morceau}</Fragment>;
                deja.add(entree.terme);
                return <Terme key={j} mot={morceau} entree={entree} />;
              })
            : ligne}
        </Fragment>
      ))}
    </span>
  );
}

function Terme({ mot, entree }: { mot: string; entree: GlossaireEntree }) {
  const id = useId();
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className="rounded-sm font-medium text-ink underline decoration-accent decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid"
        aria-describedby={`${id}-indice`}
      >
        {mot}
      </button>
      <span id={`${id}-indice`} className="sr-only">
        (définition disponible)
      </span>
      <span popover="auto" id={id} className="definition">
        <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">Définition</span>
        <span className="titre mt-1 block text-xl">{entree.terme}</span>
        <span className="mt-2 block leading-relaxed text-ink">{entree.definition}</span>
        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          className="mt-4 rounded-full border border-line-strong px-4 py-2 text-sm font-semibold"
        >
          Fermer
        </button>
      </span>
    </>
  );
}
