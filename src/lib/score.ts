/**
 * Score d'engagement (0 à 100) : combien la décision d'achat engage le sportif.
 * Il choisit la forme de la page. Chaque signal est expliqué sur la page (« Pourquoi cette page ? »).
 */
import type { Forme, ProduitVestiaire, Score, Signal } from "./types";

export const SEUIL_EXPRESS = 35;
export const SEUIL_EXPERT = 65;

const borne = (x: number) => Math.max(0, Math.min(1, x));
const arrondi = (x: number) => Math.round(x * 10) / 10;

const NIVEAUX: Record<string, number> = { "débutant": 0, "tous niveaux": 0.2, "intermédiaire": 0.4, "confirmé": 0.67, "expert": 1 };

export function formeDe(total: number): Forme {
  if (total < SEUIL_EXPRESS) return "express";
  if (total > SEUIL_EXPERT) return "expert";
  return "equilibre";
}

export function prixPrincipal(p: ProduitVestiaire): number {
  return p.modeles.find((m) => m.id === p.modeleParDefaut)?.prix.actuel ?? p.modeles[0]?.prix.actuel ?? 0;
}

export function scorer(p: ProduitVestiaire): Score {
  const prix = prixPrincipal(p);
  const vPrix = borne(Math.log10(Math.max(prix, 1)) / Math.log10(3000));

  const vTechnique = borne((p.fonctionnalites.length * 1.5 + p.caracteristiques.length * 0.25) / 20);

  const niveauxConnus = p.niveaux.map((n) => NIVEAUX[n]).filter((n) => n !== undefined);
  const vNiveau = niveauxConnus.length ? Math.min(...niveauxConnus) : 0.3;

  const vSecurite = borne((p.usageRestriction ? 0.6 : 0) + (p.notice ? 0.4 : 0));

  const annees = p.garantie.annees ?? 0;
  const vDuree = p.garantie.aVie ? 1 : borne((annees - 1) / 4);

  const brut: Omit<Signal, "points">[] = [
    {
      id: "prix",
      libelle: "Prix",
      poids: 35,
      valeur: vPrix,
      explication: `${prix.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}, sur une échelle logarithmique de 1 € à 3 000 €`,
    },
    {
      id: "technique",
      libelle: "Richesse technique",
      poids: 20,
      valeur: vTechnique,
      explication: `${p.fonctionnalites.length} bloc(s) de fonctionnalités, ${p.caracteristiques.length} caractéristiques utiles`,
    },
    {
      id: "niveau",
      libelle: "Niveau de pratique",
      poids: 15,
      valeur: vNiveau,
      explication: p.niveaux.length ? `Conçu pour : ${p.niveaux.join(", ")}` : "Niveau non précisé par la fiche",
    },
    {
      id: "securite",
      libelle: "Sécurité",
      poids: 15,
      valeur: vSecurite,
      explication: [p.usageRestriction ? "limite d'usage" : null, p.notice ? "notice" : null].filter(Boolean).join(" et ") || "Aucune limite d'usage ni notice",
    },
    {
      id: "duree",
      libelle: "Durée d'engagement",
      poids: 15,
      valeur: vDuree,
      explication: p.garantie.aVie ? "Garantie à vie sur une partie du produit" : `Garantie de ${annees || "?"} an(s)`,
    },
  ];
  const signaux: Signal[] = brut.map((s) => ({ ...s, valeur: arrondi(s.valeur), points: arrondi(s.valeur * s.poids) }));
  const total = Math.round(signaux.reduce((a, s) => a + s.valeur * s.poids, 0));
  return { total, forme: formeDe(total), signaux };
}
