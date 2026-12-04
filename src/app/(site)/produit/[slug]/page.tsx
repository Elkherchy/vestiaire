import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import { SpotChoix } from "@/components/fiche/SpotChoix";
import { conditionsDuSpot, spotsEcume } from "@/lib/conditions";
import { composer } from "@/lib/plan";
import { lireGlossaire, produitParSlug } from "@/lib/produits";

export async function generateMetadata({ params }: PageProps<"/produit/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const produit = await produitParSlug(slug);
  if (!produit) return { title: "Produit introuvable" };
  return { title: produit.nom, description: produit.accroche || produit.concuPour };
}

export default function PageProduit(props: PageProps<"/produit/[slug]">) {
  return (
    <Suspense fallback={<Squelette />}>
      <Fiche {...props} />
    </Suspense>
  );
}

async function Fiche({ params, searchParams }: PageProps<"/produit/[slug]">) {
  const { slug } = await params;
  const { spot: spotParam } = await searchParams;
  const spotId = typeof spotParam === "string" ? spotParam : null;
  await connection();

  const [produit, glossaire, spot, spots] = await Promise.all([
    produitParSlug(slug),
    lireGlossaire(),
    spotId ? conditionsDuSpot(spotId) : Promise.resolve(null),
    spotsEcume(),
  ]);
  if (!produit) notFound();
  const plan = composer(produit, { spot, maintenant: new Date() });

  return (
    <FicheProduit
      produit={produit}
      plan={plan}
      glossaire={glossaire}
      spot={spot}
      enTete={
        <div className="flex flex-col gap-4 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Fil d’Ariane" className="text-sm text-ink-muted">
              <ol className="flex flex-wrap items-center gap-1.5">
                <li>
                  <Link href="/" className="underline-offset-4 hover:text-ink hover:underline">
                    Produits
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-ink">
                  {produit.nature}
                </li>
              </ol>
            </nav>
            <SpotChoix spots={spots} actuel={spot?.id ?? null} chemin={`/produit/${produit.slug}`} />
          </div>
        </div>
      }
    />
  );
}

function Squelette() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6" aria-busy="true" aria-label="Chargement de la fiche">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-3xl bg-sunken" />
        <div className="flex flex-col gap-4">
          <div className="h-4 w-40 animate-pulse rounded-full bg-sunken" />
          <div className="h-14 w-4/5 animate-pulse rounded-2xl bg-sunken" />
          <div className="h-6 w-2/3 animate-pulse rounded-full bg-sunken" />
          <div className="mt-6 h-12 w-48 animate-pulse rounded-full bg-sunken" />
        </div>
      </div>
    </div>
  );
}
