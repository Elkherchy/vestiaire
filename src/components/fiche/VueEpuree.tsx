"use client";

import Image from "next/image";
import { useId } from "react";
import { euros } from "@/lib/format";
import { preferences } from "@/lib/preferences";
import { Ecouter } from "./Ecouter";
import { LienDecathlon, Prix } from "./Elements";
import { useFiche } from "./etat";
import { Texte } from "./Texte";

/**
 * Lecture épurée : une colonne, cinq informations, aucune animation ni galerie.
 * Pensée contre la surcharge cognitive ; tout le reste reste à un réglage près.
 */
export function VueEpuree({ script }: { script: string }) {
  const { produit, modele, mesures, majMesures, recommandation, taille } = useFiche();
  const id = useId();
  const pointure = produit.typeTaille === "pointure";
  const corporelle = modele.tailles.some((t) => t.plageCm);
  const t = modele.tailles.find((x) => x.valeur === taille);
  const retrait = produit.livraison.find((l) => l.type === "retrait");

  return (
    <article className="mx-auto max-w-2xl px-4 pt-8 text-lg leading-relaxed sm:px-6">
      <p className="text-sm font-semibold text-ink-muted">Lecture épurée</p>
      <h1 className="titre mt-1 text-4xl">{produit.nom}</h1>
      {modele.images[0] && (
        <div className="relative mt-5 aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl bg-photo">
          <Image src={modele.images[0]} alt={`${produit.nom}, coloris ${modele.couleur.nom}`} fill sizes="384px" className="object-contain p-3" />
        </div>
      )}
      <ol className="mt-8 space-y-8">
        <li>
          <h2 className="text-base font-semibold text-ink-muted">1. Le prix</h2>
          <div className="mt-1">
            <Prix />
          </div>
        </li>
        <li>
          <h2 className="text-base font-semibold text-ink-muted">2. Votre taille</h2>
          {pointure || corporelle ? (
            <div className="mt-2 flex flex-col gap-2">
              <label htmlFor={id}>{pointure ? "Votre pointure" : "Votre hauteur en centimètres"}</label>
              <input
                id={id}
                type="number"
                inputMode="numeric"
                value={(pointure ? mesures.pointure : mesures.hauteurCm) ?? ""}
                onChange={(e) => {
                  const v = e.target.value ? Number(e.target.value) : null;
                  majMesures(pointure ? { pointure: v } : { hauteurCm: v });
                }}
                className="chiffres min-h-12 max-w-48 rounded-xl border border-line-strong bg-card px-4"
              />
              <p aria-live="polite">{recommandation ? <strong>Taille {recommandation.taille}.</strong> : "La taille conseillée s’affichera ici."}</p>
            </div>
          ) : (
            <p className="mt-1">Taille unique.</p>
          )}
        </li>
        <li>
          <h2 className="text-base font-semibold text-ink-muted">3. Ce qu’il apporte</h2>
          <ul className="mt-1 list-disc space-y-1 pl-6">
            {produit.benefices.slice(0, 3).map((b) => (
              <li key={b.titre}>
                <Texte>{b.texte}</Texte>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <h2 className="text-base font-semibold text-ink-muted">4. Disponible ?</h2>
          <p className="mt-1">
            {t ? (t.enLigne ? `Taille ${t.valeur} disponible en ligne` : `Taille ${t.valeur} indisponible en ligne`) : "Disponible en ligne"}
            {retrait ? `, retrait en magasin ${retrait.cout ? euros(retrait.cout) : "gratuit"}.` : "."}
          </p>
        </li>
        <li>
          <h2 className="text-base font-semibold text-ink-muted">5. Garantie</h2>
          <p className="mt-1">{produit.garantie.details.length ? produit.garantie.details.join(" ; ") : `${produit.garantie.annees ?? "?"} an(s).`}</p>
        </li>
      </ol>
      <div className="mt-10 flex flex-col gap-4">
        <LienDecathlon />
        <Ecouter script={script} />
        <button type="button" onClick={() => preferences.ecrire({ epure: false })} className="self-start text-base font-medium underline underline-offset-4">
          Afficher la fiche complète
        </button>
      </div>
    </article>
  );
}
