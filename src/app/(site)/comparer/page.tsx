import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { listerProduits } from "@/lib/produits";

export const metadata: Metadata = {
  title: "Comparer",
  description: "Les fiches côte à côte, dans des écrans de téléphone : même moteur, des pages différentes.",
};

const NOM_FORME = { express: "Express", equilibre: "Équilibre", expert: "Expert" } as const;

export default function Comparer() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <header className="pt-10 pb-8">
        <h1 className="titre text-4xl sm:text-5xl">Même moteur, deux pages</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
          Chaque écran affiche une vraie fiche, à la largeur d’un téléphone. Ouvrez le panneau Confort en haut à droite : le niveau, la taille du
          texte ou le thème changent dans les deux écrans à la fois.
        </p>
      </header>
      <Suspense fallback={<div className="h-[46rem] animate-pulse rounded-[2.5rem] bg-sunken" aria-busy="true" />}>
        <Ecrans />
      </Suspense>
    </div>
  );
}

async function Ecrans() {
  await connection();
  const liste = await listerProduits();
  return (
    <ul className="-mx-4 flex snap-x snap-mandatory gap-8 overflow-x-auto px-4 pb-6 lg:mx-0 lg:justify-center lg:px-0">
      {liste.map(({ produit, score }) => (
        <li key={produit.slug} className="flex shrink-0 snap-center flex-col items-center gap-4">
          <div className="rounded-[2.75rem] border border-line-strong bg-sunken p-2.5 shadow-[var(--shadow-lg,0_20px_50px_rgb(0_0_0/0.35))]">
            <iframe
              src={`/integre/${produit.slug}`}
              title={`Aperçu téléphone : ${produit.nom}`}
              loading="lazy"
              className="h-[44rem] max-h-[78dvh] w-[min(390px,calc(100vw-4rem))] rounded-[2.25rem] bg-canvas"
            />
          </div>
          <p className="text-center">
            <span className="block font-semibold">{produit.nature}</span>
            <span className="chiffres text-sm text-ink-muted">
              Page {produit.milieu ? "Conditions" : NOM_FORME[score.forme]} · score {score.total}/100
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
}
