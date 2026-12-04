import { conditionsDuSpot } from "@/lib/conditions";
import { type BrutProduit, schemaFiche } from "@/lib/decathlon";
import { normaliser } from "@/lib/normaliser";
import { composer } from "@/lib/plan";

const TAILLE_MAX = 2_000_000;

/**
 * Mode jury : compose la page d'une fiche envoyée, sans rien écrire en base.
 * Corps : la fiche JSON au format Decathlon. `?spot=<id Écume>` facultatif.
 */
export async function POST(req: Request) {
  const longueur = Number(req.headers.get("content-length") ?? 0);
  if (longueur > TAILLE_MAX) return erreur(413, "Fiche trop lourde (2 Mo au plus).");
  const texte = await req.text();
  if (texte.length > TAILLE_MAX) return erreur(413, "Fiche trop lourde (2 Mo au plus).");

  let json: unknown;
  try {
    json = JSON.parse(texte);
  } catch {
    return erreur(400, "Ce texte n’est pas du JSON valide.");
  }

  const lu = schemaFiche.safeParse(json);
  if (!lu.success) {
    const details = lu.error.issues.map((i) => `${i.path.join(".") || "racine"} : ${i.message}`);
    return erreur(422, "La fiche doit contenir au moins supermodelId, webLabel et un modèle dans models.", details);
  }

  try {
    const produit = normaliser(lu.data as unknown as BrutProduit);
    const spotId = new URL(req.url).searchParams.get("spot");
    const spot = spotId ? await conditionsDuSpot(spotId) : null;
    return Response.json({ produit, plan: composer(produit, { spot, maintenant: new Date() }), spot });
  } catch (e) {
    return erreur(422, "La fiche n’a pas pu être lue.", [e instanceof Error ? e.message : String(e)]);
  }
}

function erreur(statut: number, message: string, details: string[] = []) {
  return Response.json({ erreur: message, details }, { status: statut });
}
