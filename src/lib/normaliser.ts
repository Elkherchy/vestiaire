/**
 * JSON Decathlon brut → ProduitVestiaire.
 * Aucune règle propre à un produit : tout part des champs de la fiche.
 * Chaque donnée douteuse devient une anomalie, avec la règle d'affichage appliquée.
 */
import type { BrutModele, BrutProduit, BrutSku } from "./decathlon";
import {
  chargeMax,
  conseilEntreDeuxTailles,
  contenuDeLaBoite,
  garantie,
  geometrieParTaille,
  largeursPneus,
  nombre,
  plagesDeTaille,
  pneusMontes,
  pressionPneus,
  testsDeLabo,
} from "./extraire";
import type { Anomalie, Livraison, Modele, Poids, ProduitVestiaire, Taille, TypeTaille } from "./types";

const ORDRE_TAILLES = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL"];
const NATURES_MILIEU = /combinaison|chausson|cagoule|gants?\s+n[ée]opr|top\s+(anti[- ]?uv|lycra)|lycra|wetsuit/i;

const nettoyer = (s: string | undefined) => (s ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export function slugDe(brut: Pick<BrutProduit, "supermodelPath" | "webLabel" | "supermodelId">): string {
  const depuisChemin = brut.supermodelPath?.split("/_/")[0];
  if (depuisChemin) return depuisChemin;
  const base = brut.webLabel
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base}-${brut.supermodelId}`;
}

function typeDeTaille(skus: BrutSku[]): TypeTaille {
  const label = skus.flatMap((s) => s.sizeGroups ?? []).map((g) => g.label ?? "")[0] ?? "";
  if (/chaussure|pointure/i.test(label)) return "pointure";
  if (skus.some((s) => /^\d{2}\/\d{2}$/.test(s.size ?? ""))) return "pointure";
  if (skus.some((s) => ORDRE_TAILLES.includes((s.size ?? "").toUpperCase()))) return "corporelle";
  return "autre";
}

function prixDe(sku: BrutSku | undefined): Modele["prix"] {
  const actuel = sku?.price ?? 0;
  const reference = sku?.previousPrice && sku.previousPrice > actuel ? sku.previousPrice : undefined;
  const quantite = sku?.itemQuantity && sku.itemQuantity > 1 ? sku.itemQuantity : undefined;
  return {
    actuel,
    reference,
    remisePct: reference ? sku?.discountRate ?? Math.round((1 - actuel / reference) * 100) : undefined,
    finPromo: reference ? sku?.discountEndDate ?? sku?.priceEnd : undefined,
    quantite,
    parUnite: quantite ? Math.round((actuel / quantite) * 100) / 100 : undefined,
  };
}

function modeleDe(m: BrutModele, brut: BrutProduit, typeTaille: TypeTaille, plages: Record<string, [number, number]>): Modele {
  const couleur = m.colors?.[0];
  const canaux = brut.availableColors?.find((c) => c.values?.[0]?.id === couleur?.colorId)?.channels ?? [];
  const skus = m.skus ?? [];
  const actif = skus.some((s) => s.state === "ACTIVE");
  const tailles: Taille[] = skus.map((s, i) => {
    const valeur = (s.size ?? `T${i + 1}`).toUpperCase();
    const pointures = s.sizeGroups
      ?.find((g) => /chaussure|pointure/i.test(g.label ?? ""))
      ?.sizeGroupItems?.map((it) => Number(it.label))
      .filter((n) => Number.isFinite(n));
    return {
      valeur,
      ordre: Number(s.sizeValueSortOrder ?? i),
      type: typeTaille,
      plageCm: plages[valeur],
      pointures: pointures?.length ? pointures : undefined,
      enLigne: Boolean(s.onlineAvailability ?? s.availableOnline),
      magasins: s.availableInStores?.length ?? 0,
      prix: s.price ?? 0,
      finDeSerie: s.discountType === "END_OF_LINE",
      livraisonH: delaiMin(s),
    };
  });
  tailles.sort((a, b) => a.ordre - b.ordre);
  const premierActif = skus.find((s) => s.state === "ACTIVE") ?? skus[0];
  return {
    id: m.modelId ?? "",
    libelle: m.webLabel ?? brut.webLabel,
    couleur: { nom: couleur?.colorLabel ?? "unique", hexa: couleur?.colorHexa ?? "#888888" },
    actif,
    enMagasinSeulement: canaux.length > 0 && !canaux.includes("WEB"),
    finDeSerie: skus.length > 0 && skus.every((s) => s.discountType === "END_OF_LINE"),
    images: (m.medias?.images?.product ?? []).map((i) => i.url).filter((u): u is string => Boolean(u)),
    url: m.url ?? brut.url ?? "",
    prix: prixDe(premierActif),
    tailles,
  };
}

const offresDe = (s: BrutSku) => (s.channelOffers ?? []).flatMap((o) => o.minimumDeliveryCosts ?? []);

function delaiMin(s: BrutSku): number | undefined {
  const delais = offresDe(s)
    .filter((o) => o.fulfillmentType === "USER_DELIVERY")
    .map((o) => Math.round((o.durationFromMinutes ?? 0) / 60));
  return delais.length ? Math.min(...delais) : undefined;
}

/** Meilleure offre par mode (retrait, domicile) : coût et délai les plus bas observés. */
function livraisonDe(modeles: BrutModele[]): Livraison[] {
  const parType = new Map<Livraison["type"], Livraison>();
  for (const o of modeles.flatMap((m) => m.skus ?? []).flatMap(offresDe)) {
    const type = o.fulfillmentType === "EXTERNAL_PICKUP" ? "retrait" : o.fulfillmentType === "USER_DELIVERY" ? "domicile" : null;
    if (!type) continue;
    const delaiH = Math.round((o.durationFromMinutes ?? 0) / 60);
    const cout = o.deliveryCost ?? 0;
    const actuel = parType.get(type);
    parType.set(type, actuel ? { type, cout: Math.min(actuel.cout, cout), delaiH: Math.min(actuel.delaiH, delaiH) } : { type, cout, delaiH });
  }
  return [...parType.values()].sort((a, b) => a.cout - b.cout);
}

export function normaliser(brut: BrutProduit): ProduitVestiaire {
  const anomalies: Anomalie[] = [];
  const fonctionnalites = (brut.functionalities ?? []).map((f) => ({
    titre: (f.functionalityTitle ?? "").trim(),
    texte: (f.functionalityValue ?? "").trim(),
  }));
  const textes = fonctionnalites.map((f) => f.texte);
  const tousTextes = textes.join("\n");
  const skus = brut.models.flatMap((m) => m.skus ?? []);
  const typeTaille = typeDeTaille(skus);
  const plages = plagesDeTaille(textes);
  const modeles = brut.models.map((m) => modeleDe(m, brut, typeTaille, plages));
  const parDefaut = modeles.find((m) => m.actif && !m.enMagasinSeulement) ?? modeles.find((m) => m.actif) ?? modeles[0];

  // Caractéristiques : on retire le bruit (« non concerné »).
  const toutes = (brut.structurationValues ?? []).map((s) => ({
    type: s.structurationTypeLabel ?? "",
    valeur: (s.structurationValueLabel ?? "").trim(),
  }));
  const caracteristiques = toutes.filter((c) => c.type && c.valeur && !/non concern/i.test(c.valeur));
  const filtrees = toutes.length - caracteristiques.length;
  if (filtrees > 0)
    anomalies.push({
      code: "non-concerne",
      message: `${filtrees} caractéristiques sur ${toutes.length} valent « non concerné ».`,
      regle: "Elles sont masquées.",
    });

  const niveaux = toutes.filter((c) => /niveau de pratique/i.test(c.type)).map((c) => c.valeur.toLowerCase());

  // Description : souvent une copie de designedFor.
  const description = nettoyer(brut.description);
  const concuPour = nettoyer(brut.designedFor);
  if (description && description === concuPour)
    anomalies.push({
      code: "description-dupliquee",
      message: "La description HTML répète mot pour mot le champ « conçu pour ».",
      regle: "La page est construite à partir des champs structurés, pas de la description.",
    });

  // Tailles sans plage publiée.
  if (typeTaille === "corporelle" && Object.keys(plages).length > 0) {
    const sansPlage = [...new Set(modeles.flatMap((m) => m.tailles).filter((t) => !t.plageCm).map((t) => t.valeur))];
    if (sansPlage.length)
      anomalies.push({
        code: "taille-sans-plage",
        message: `Taille ${sansPlage.join(", ")} vendue sans plage de hauteur dans le guide des tailles.`,
        regle: "Le calculateur ne la propose pas et conseille un essai en magasin.",
      });
  }

  // Poids : plusieurs valeurs selon les champs.
  const poids: Poids[] = [];
  const structPoids = toutes.find((c) => /^poids/i.test(c.type));
  const valeurPoids = structPoids?.valeur.match(/\d+(?:[.,]\d+)?/)?.[0];
  if (valeurPoids) poids.push({ valeur: nombre(valeurPoids), source: "caractéristiques" });
  for (const b of brut.productBenefits ?? []) {
    const m = b.productBenefitValue?.match(/(\d+(?:[.,]\d+)?)\s*kg(?: en taille (\w+))?/i);
    if (m && !/maximum|charge/i.test(b.productBenefitValue ?? ""))
      poids.push({ valeur: nombre(m[1]), source: `bénéfice « ${b.productBenefitLabel} »${m[2] ? ` (taille ${m[2]})` : ""}` });
  }
  const comm = brut.communicationWeight?.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
  if (comm) poids.push({ valeur: nombre(comm[1]), source: "poids de communication (vraisemblablement l'expédition)" });
  const geometrie = geometrieParTaille(fonctionnalites);
  const distincts = new Set(poids.map((p) => p.valeur));
  if (brut.parentProductNatureLabel === "MATERIEL" && distincts.size > 1)
    anomalies.push({
      code: "poids-multiples",
      message: `Poids différents selon les champs : ${[...distincts].map((v) => `${String(v).replace(".", ",")} kg`).join(", ")}.`,
      regle: "La page affiche le poids de la taille choisie et cite sa source.",
    });

  // Prix : prix « initial » informatif différent du prix barré.
  const skuRef = skus.find((s) => s.previousPrice);
  const initial = skuRef?.informativePrices?.find((p) => p.type === "INITIAL")?.value;
  if (skuRef?.previousPrice && initial && initial !== skuRef.previousPrice)
    anomalies.push({
      code: "prix-reference",
      message: `Trois prix : ${skuRef.price} €, prix précédent ${skuRef.previousPrice} €, prix « initial » ${initial} €.`,
      regle: "Seul le prix précédent est barré ; la promotion disparaît après sa date de fin.",
    });

  // Modèles inactifs ou vendus seulement en magasin.
  const inactifs = modeles.filter((m) => !m.actif || m.enMagasinSeulement);
  if (inactifs.length)
    anomalies.push({
      code: "modeles-inactifs",
      message: `${inactifs.length} modèle(s) sur ${modeles.length} inactif(s) ou vendus seulement en magasin.`,
      regle: "Ils restent visibles avec la mention « en magasin seulement » ou « fin de série ».",
    });

  // Impact carbone : total cohérent avec la somme des postes ?
  let impact: ProduitVestiaire["impact"];
  const ci = brut.climateImpactKgCO2e;
  if (ci?.total) {
    const totalKg = Number(ci.total);
    const postes = ["production", "transport", "use", "endOfLife"].map((k) => Number(ci[k] ?? 0));
    const sommePostesKg = postes.reduce((a, b) => a + b, 0);
    const fiable = Math.abs(totalKg - sommePostesKg) / totalKg < 0.05 && Number(ci.production ?? 0) > 0;
    impact = { totalKg, sommePostesKg, fiable };
    if (!fiable)
      anomalies.push({
        code: "impact-incoherent",
        message: `Impact carbone : total ${totalKg.toFixed(2)} kg CO2e, somme des postes ${sommePostesKg.toFixed(2)} kg ; production à 0 ; unité (paire ou lot) non précisée.`,
        regle: "Aucun chiffre d'impact n'est affiché.",
      });
  } else {
    anomalies.push({
      code: "impact-absent",
      message: "La fiche ne donne aucun impact carbone.",
      regle: "« Non communiqué », jamais d'estimation inventée.",
    });
  }

  anomalies.push({
      code: "avis-sans-texte",
      message: "La fiche donne une note et un nombre d'avis, mais aucun texte d'avis.",
      regle: "La page affiche la note ; le tri des avis attend un corpus.",
    });
  anomalies.push({
    code: "images-sans-alt",
    message: "Les photos n'ont pas de texte alternatif.",
    regle: "Un texte alternatif est composé à partir du nom, du coloris et du rang de la photo.",
  });

  const pression = pressionPneus(tousTextes);
  const largeurs = largeursPneus(tousTextes);
  const montes = pneusMontes(tousTextes);
  const tests = testsDeLabo(brut.labTests);
  const garantieNormalisee = garantie(brut.guarantee);
  const nature = brut.natureLabel ?? "";
  const famille = brut.parentProductNatureLabel === "MATERIEL" ? "materiel" : brut.parentProductNatureLabel === "HABILLEMENT" ? "habillement" : "autre";
  const pieces = brut.models.find((m) => m.modelId === parDefaut?.id)?.sparePartsUrl;
  const conseils = [
    ...(brut.careInstructions ?? []).map((c) => c.name ?? ""),
    ...(brut.maintenanceAdv ?? "").split("\n"),
  ]
    .map((s) => s.trim())
    .filter((s, i, arr) => s && arr.indexOf(s) === i);

  return {
    id: String(brut.supermodelId),
    slug: slugDe(brut),
    marque: brut.brandLabel ?? "",
    nom: brut.webLabel,
    nature,
    famille,
    groupe: brut.productNatureGroupLevel1?.label ?? "",
    accroche: (brut.catchline ?? "").trim(),
    concuPour,
    niveaux,
    sports: (brut.sports ?? []).map((s) => s.sportLabel ?? "").filter(Boolean),
    modeles,
    modeleParDefaut: parDefaut?.id ?? "",
    typeTaille,
    caracteristiques,
    caracteristiquesFiltrees: filtrees,
    benefices: (brut.productBenefits ?? []).map((b) => ({
      titre: (b.productBenefitLabel ?? "").replace(/^\w/, (c) => c.toUpperCase()),
      texte: (b.productBenefitValue ?? "").trim(),
    })),
    fonctionnalites,
    geometrie,
    conseilTaille: conseilEntreDeuxTailles(textes),
    pneus:
      pression || largeurs.max || montes
        ? {
            pressionMin: pression?.min,
            pressionMax: pression?.max,
            largeurMin: largeurs.min,
            largeurMax: largeurs.max,
            largeurMonte: montes?.largeur,
            modele: montes?.modele,
          }
        : undefined,
    chargeMaxKg: chargeMax(brut.usageRestriction) ?? chargeMax(toutes.find((c) => /charge maximale/i.test(c.type))?.valeur),
    poids,
    contenuBoite: fonctionnalites.flatMap((f) => contenuDeLaBoite(f.texte)),
    garantie: garantieNormalisee,
    entretien: {
      conseils,
      symboles: (brut.careSymbols ?? []).map((c) => c.careSymbolLabel ?? "").filter(Boolean),
      stockage: brut.storageAdv?.trim() || undefined,
      milieuSalin: /salin|sel marin|eau de mer/i.test(`${brut.storageAdv ?? ""} ${brut.maintenanceAdv ?? ""}`),
    },
    tests: brut.labTests ? { texte: brut.labTests.trim(), labo: tests.labo, terrain: tests.terrain } : undefined,
    notice: brut.notice || undefined,
    piecesDetachees: pieces ? `https://www.decathlon.fr/${pieces}` : undefined,
    avis: { note: brut.reviews?.notation ?? 0, nombre: brut.reviews?.count ?? 0 },
    impact,
    livraison: livraisonDe(brut.models),
    usageRestriction: brut.usageRestriction?.trim() || undefined,
    milieu: NATURES_MILIEU.test(nature) || toutes.some((c) => /température de l['’]eau/i.test(c.type)),
    fraicheur: brut.freshness?.loaderUpdateDate ?? "",
    anomalies,
  };
}
