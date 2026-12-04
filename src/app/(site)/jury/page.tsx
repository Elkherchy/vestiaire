import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { spotsEcume } from "@/lib/conditions";
import { lireGlossaire, listerProduits } from "@/lib/produits";
import { Jury } from "./Jury";

export const metadata: Metadata = {
  title: "Mode jury",
  description: "Composer une fiche Caméléon à partir de n’importe quelle fiche Decathlon au format JSON.",
};

export default function PageJury() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <header className="pt-10 pb-8">
          <h1 className="titre text-4xl sm:text-5xl">Mode jury</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">
            Collez une fiche au format du dépôt Decathlon, chargez un fichier ou partez d’un exemple. Changez un prix, retirez des fonctionnalités :
            le moteur recompose la page. Rien n’est enregistré.
          </p>
        </header>
      </div>
      <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse rounded-3xl bg-sunken" aria-busy="true" />}>
        <Donnees />
      </Suspense>
    </div>
  );
}

async function Donnees() {
  await connection();
  const [liste, glossaire, spots] = await Promise.all([listerProduits(), lireGlossaire(), spotsEcume()]);
  return <Jury exemples={liste.map(({ produit }) => ({ slug: produit.slug, nature: produit.nature }))} glossaire={glossaire} spots={spots} />;
}
