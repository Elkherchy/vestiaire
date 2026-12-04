/**
 * Compositeur Caméléon : produit + contexte → plan de page.
 * Chaque module déclare quand il s'applique et dans quelles formes il apparaît.
 * Aucun identifiant de produit ici.
 */
import { scorer } from "./score";
import type { ConditionsSpot, Forme, ModuleId, Plan, PlanModule, ProduitVestiaire } from "./types";

interface DefinitionModule {
  id: ModuleId;
  titre: (p: ProduitVestiaire) => string;
  applicable: (p: ProduitVestiaire, ctx: { spot: ConditionsSpot | null }) => boolean;
  /** Rang dans chaque forme ; absent = module non affiché dans cette forme. */
  rang: Partial<Record<Forme, number>>;
  compactEn?: Forme[];
}

const MOTS_COMPOSANTS = [/cadre/i, /fourche/i, /pilotage|cintre/i, /transmission/i, /frein/i, /roue/i, /pneu/i, /position|selle/i];

export function composantsReperes(p: ProduitVestiaire): number {
  return MOTS_COMPOSANTS.filter((re) => p.fonctionnalites.some((f) => re.test(f.titre))).length;
}

export const MODULES: DefinitionModule[] = [
  {
    id: "contexte",
    titre: (p) => (p.milieu ? "Pour l’eau du jour" : "Pour votre spot"),
    applicable: (_p, ctx) => ctx.spot !== null,
    rang: { express: 1, equilibre: 1, expert: 1 },
    compactEn: ["express"],
  },
  {
    id: "essentiel",
    titre: () => "L’essentiel",
    applicable: (p) => p.benefices.length > 0,
    rang: { expert: 2 },
  },
  {
    id: "taille",
    titre: (p) => (p.typeTaille === "corporelle" ? "Votre taille" : "Taille"),
    applicable: (p) => p.modeles.some((m) => m.tailles.some((t) => t.plageCm)) || p.geometrie.length > 0,
    rang: { equilibre: 3, expert: 3 },
  },
  {
    id: "composants",
    titre: () => "Les composants",
    applicable: (p) => composantsReperes(p) >= 4,
    rang: { expert: 4 },
  },
  {
    id: "usage",
    titre: () => "Charge, pneus et terrain",
    applicable: (p) => Boolean(p.chargeMaxKg || p.pneus?.pressionMin || p.contenuBoite.length),
    rang: { equilibre: 5, expert: 5 },
  },
  {
    id: "benefices",
    titre: () => "Pourquoi elles tiennent",
    applicable: (p) => p.benefices.length > 0,
    rang: { express: 2, equilibre: 2 },
    compactEn: ["express"],
  },
  {
    id: "resistance",
    titre: () => "Résistance prouvée",
    applicable: (p) => Boolean(p.tests?.labo.length),
    rang: { express: 3, equilibre: 6 },
    compactEn: ["express"],
  },
  {
    id: "caracteristiques",
    titre: () => "Fiche technique",
    applicable: (p) => p.caracteristiques.length > 0 || p.fonctionnalites.length > 1,
    rang: { equilibre: 4, expert: 6 },
  },
  {
    id: "disponibilite",
    titre: (p) => (p.famille === "materiel" ? "Stock, retrait et atelier" : "Disponibilité"),
    applicable: (p) => p.modeles.length > 0,
    rang: { equilibre: 7, expert: 7 },
  },
  {
    id: "duree",
    titre: () => "Ce produit dans cinq ans",
    applicable: () => true,
    rang: { express: 5, equilibre: 8, expert: 8 },
    compactEn: ["express"],
  },
  {
    id: "entretien",
    titre: () => "Entretien",
    applicable: (p) => p.entretien.conseils.length > 0 || p.entretien.symboles.length > 0,
    rang: { express: 4, equilibre: 9, expert: 9 },
    compactEn: ["express"],
  },
  {
    id: "avis",
    titre: () => "Avis",
    applicable: (p) => p.avis.nombre > 0,
    rang: { equilibre: 10, expert: 10 },
  },
  {
    id: "pourquoi",
    titre: (p) => (scorer(p).forme === "express" ? "Pourquoi cette page est-elle si courte ?" : "Pourquoi cette page est-elle si détaillée ?"),
    applicable: () => true,
    rang: { express: 6, equilibre: 11, expert: 11 },
  },
  {
    id: "sources",
    titre: () => "D’où viennent ces informations ?",
    applicable: () => true,
    rang: { express: 7, equilibre: 12, expert: 12 },
  },
];

export function composer(p: ProduitVestiaire, ctx: { spot: ConditionsSpot | null; maintenant: Date }): Plan {
  const score = scorer(p);
  const forme = score.forme;
  const modules: PlanModule[] = MODULES.filter((m) => m.rang[forme] !== undefined && m.applicable(p, ctx))
    .sort((a, b) => (a.rang[forme] ?? 0) - (b.rang[forme] ?? 0))
    .map((m) => ({ id: m.id, titre: m.titre(p), variante: m.compactEn?.includes(forme) ? "compact" : "complet" }));
  const modele = p.modeles.find((m) => m.id === p.modeleParDefaut);
  const fin = modele?.prix.finPromo;
  return {
    forme,
    score,
    milieu: p.milieu,
    promoActive: Boolean(modele?.prix.reference && fin && ctx.maintenant.getTime() < Date.parse(fin)),
    modules,
  };
}
