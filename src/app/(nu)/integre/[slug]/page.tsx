import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import { conditionsDuSpot } from "@/lib/conditions";
import { composer } from "@/lib/plan";
import { lireGlossaire, produitParSlug } from "@/lib/produits";

export const metadata: Metadata = { title: "Aperçu", robots: { index: false } };

export default function PageIntegree(props: PageProps<"/integre/[slug]">) {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-ink-muted">Chargement…</p>}>
      <Fiche {...props} />
    </Suspense>
  );
}

async function Fiche({ params, searchParams }: PageProps<"/integre/[slug]">) {
  const { slug } = await params;
  const { spot: spotParam } = await searchParams;
  await connection();
  const [produit, glossaire, spot] = await Promise.all([
    produitParSlug(slug),
    lireGlossaire(),
    typeof spotParam === "string" ? conditionsDuSpot(spotParam) : Promise.resolve(null),
  ]);
  if (!produit) notFound();
  return <FicheProduit produit={produit} plan={composer(produit, { spot, maintenant: new Date() })} glossaire={glossaire} spot={spot} />;
}
