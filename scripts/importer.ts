/**
 * Import des fiches Decathlon dans MongoDB.
 * Lit chaque JSON produit de `data/` (et `data/glossaire.json`), normalise, calcule le score
 * et affiche le rapport d'anomalies. Relançable : remplace les documents existants.
 *
 *   npm run import
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { schemaFiche, type BrutProduit } from "../src/lib/decathlon";
import { client, db } from "../src/lib/db";
import { normaliser } from "../src/lib/normaliser";
import type { DocProduit } from "../src/lib/produits";
import { scorer } from "../src/lib/score";
import type { GlossaireEntree } from "../src/lib/types";

const DOSSIER = "data";
const ORDRE = ["chaussettes.json", "velo.json"];

async function main() {
  const base = await db();
  const fichiers = readdirSync(DOSSIER)
    .filter((f) => f.endsWith(".json") && f !== "glossaire.json")
    .sort((a, b) => (ORDRE.indexOf(a) + 1 || 99) - (ORDRE.indexOf(b) + 1 || 99));

  const produits = base.collection<DocProduit>("produits");
  const slugs: string[] = [];
  for (const [ordre, fichier] of fichiers.entries()) {
    const json: unknown = JSON.parse(readFileSync(join(DOSSIER, fichier), "utf8"));
    const verif = schemaFiche.safeParse(json);
    if (!verif.success) {
      console.warn(`✗ ${fichier} ignoré : ce n’est pas une fiche produit Decathlon.`);
      continue;
    }
    const brut = json as BrutProduit;
    const produit = normaliser(brut);
    const score = scorer(produit);
    await produits.replaceOne({ _id: produit.slug }, { produit, brut, importeLe: new Date(), ordre }, { upsert: true });
    slugs.push(produit.slug);
    console.log(`✓ ${produit.nom} → ${score.forme} (score ${score.total}/100)`);
    for (const a of produit.anomalies) console.log(`   · ${a.message} → ${a.regle}`);
  }
  await produits.deleteMany({ _id: { $nin: slugs } });

  const glossaire = JSON.parse(readFileSync(join(DOSSIER, "glossaire.json"), "utf8")) as GlossaireEntree[];
  const coll = base.collection("glossaire");
  await coll.deleteMany({});
  await coll.insertMany(glossaire.map((g) => ({ ...g })));
  console.log(`✓ Glossaire : ${glossaire.length} termes`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => (await client()).close());
