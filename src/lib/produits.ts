/**
 * Lecture des produits importés (MongoDB). Tout ce qui s'affiche vient de la base,
 * remplie par `npm run import` à partir des JSON de `data/`.
 * `io()` : lecture faite à la requête, jamais figée dans la coquille statique (le pilote MongoDB lit l'heure).
 */
import { io } from "next/cache";
import type { BrutProduit } from "./decathlon";
import { db } from "./db";
import { scorer } from "./score";
import type { GlossaireEntree, ProduitVestiaire, Score } from "./types";

export interface DocProduit {
  _id: string;
  produit: ProduitVestiaire;
  brut: BrutProduit;
  importeLe: Date;
  ordre: number;
}

export async function listerProduits(): Promise<{ produit: ProduitVestiaire; score: Score }[]> {
  await io();
  const docs = await (await db())
    .collection<DocProduit>("produits")
    .find({}, { projection: { brut: 0 } })
    .sort({ ordre: 1 })
    .toArray();
  return docs.map((d) => ({ produit: d.produit, score: scorer(d.produit) }));
}

export async function produitParSlug(slug: string): Promise<ProduitVestiaire | null> {
  await io();
  const doc = await (await db()).collection<DocProduit>("produits").findOne({ _id: slug }, { projection: { brut: 0 } });
  return doc?.produit ?? null;
}

export async function ficheBrute(slug: string): Promise<BrutProduit | null> {
  await io();
  const doc = await (await db()).collection<DocProduit>("produits").findOne({ _id: slug }, { projection: { brut: 1 } });
  return doc?.brut ?? null;
}

export async function lireGlossaire(): Promise<GlossaireEntree[]> {
  await io();
  return (await db())
    .collection<GlossaireEntree & { _id: string }>("glossaire")
    .find({}, { projection: { _id: 0 } })
    .toArray();
}
