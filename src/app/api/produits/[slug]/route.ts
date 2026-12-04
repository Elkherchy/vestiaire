import { connection, type NextRequest } from "next/server";
import { conditionsDuSpot } from "@/lib/conditions";
import { composer } from "@/lib/plan";
import { ficheBrute, produitParSlug } from "@/lib/produits";

/**
 * Un produit : la fiche normalisée et le plan de page calculé.
 * `?brut=1` renvoie la fiche Decathlon telle qu'importée ; `?spot=<id Écume>` ajoute le contexte du spot.
 */
export async function GET(req: NextRequest, ctx: RouteContext<"/api/produits/[slug]">) {
  await connection();
  const { slug } = await ctx.params;
  const headers = { "Cache-Control": "no-store, max-age=0" };
  const recherche = req.nextUrl.searchParams;

  if (recherche.get("brut") === "1") {
    const brut = await ficheBrute(slug);
    return brut ? Response.json(brut, { headers }) : Response.json({ erreur: "Produit introuvable" }, { status: 404, headers });
  }

  const produit = await produitParSlug(slug);
  if (!produit) return Response.json({ erreur: "Produit introuvable" }, { status: 404, headers });
  const spotId = recherche.get("spot");
  const spot = spotId ? await conditionsDuSpot(spotId) : null;
  return Response.json({ produit, plan: composer(produit, { spot, maintenant: new Date() }), spot }, { headers });
}
