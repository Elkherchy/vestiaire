import { connection } from "next/server";
import { db } from "@/lib/db";

const headers = { "Cache-Control": "no-store, max-age=0" };

/** Vérification de disponibilité de l’application, exécutée à chaque requête. */
export async function GET() {
  await connection();
  try {
    const base = await db();
    await base.command({ ping: 1 });
    const produits = await base.collection("produits").countDocuments();
    return Response.json(
      { statut: produits > 0 ? "ok" : "catalogue-vide", base: "connectee", produits, maintenant: new Date().toISOString() },
      { status: produits > 0 ? 200 : 503, headers },
    );
  } catch {
    return Response.json({ statut: "indisponible", base: "injoignable" }, { status: 503, headers });
  }
}
