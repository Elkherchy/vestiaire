import { connection } from "next/server";
import { listerProduits } from "@/lib/produits";

/** Liste des produits importés, avec la forme de page que le moteur leur donne. */
export async function GET() {
  await connection();
  const liste = await listerProduits();
  return Response.json(
    liste.map(({ produit, score }) => ({
      slug: produit.slug,
      nom: produit.nom,
      marque: produit.marque,
      nature: produit.nature,
      forme: score.forme,
      score: score.total,
      milieu: produit.milieu,
      page: `/produit/${produit.slug}`,
      detail: `/api/produits/${produit.slug}`,
      ficheBrute: `/api/produits/${produit.slug}?brut=1`,
    })),
    { headers: { "Cache-Control": "no-store, max-age=0" } },
  );
}
