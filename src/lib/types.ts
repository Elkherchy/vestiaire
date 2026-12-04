/**
 * Types du produit normalisé (« ProduitVestiaire ») et du plan de page.
 * Le JSON Decathlon brut est conservé à part, en base, pour l'API et le mode jury.
 */

export type Forme = "express" | "equilibre" | "expert";
export type Niveau = "debutant" | "pratiquant" | "expert";
export type TypeTaille = "pointure" | "corporelle" | "autre";

export interface Taille {
  valeur: string;
  ordre: number;
  type: TypeTaille;
  /** Plage de hauteur publiée par la fiche (cm), pour les tailles corporelles. */
  plageCm?: [number, number];
  /** Pointures couvertes, pour les chaussettes et chaussures. */
  pointures?: number[];
  enLigne: boolean;
  magasins: number;
  prix: number;
  finDeSerie: boolean;
  /** Livraison à domicile la plus rapide pour cette taille (heures). */
  livraisonH?: number;
}

export interface Prix {
  actuel: number;
  /** Prix barré : uniquement `previousPrice` de la fiche. */
  reference?: number;
  remisePct?: number;
  finPromo?: string;
  /** Quantité vendue ensemble (lot de 3 paires). */
  quantite?: number;
  parUnite?: number;
}

export interface Modele {
  id: string;
  libelle: string;
  couleur: { nom: string; hexa: string };
  actif: boolean;
  enMagasinSeulement: boolean;
  finDeSerie: boolean;
  images: string[];
  url: string;
  prix: Prix;
  tailles: Taille[];
}

export interface LigneGeometrie {
  libelle: string;
  unite: string;
  valeurs: Record<string, number>;
}

export interface Livraison {
  type: "retrait" | "domicile";
  cout: number;
  delaiH: number;
}

export interface Anomalie {
  code: string;
  message: string;
  regle: string;
}

export interface Poids {
  valeur: number;
  source: string;
}

export interface ProduitVestiaire {
  id: string;
  slug: string;
  marque: string;
  nom: string;
  nature: string;
  famille: "habillement" | "materiel" | "autre";
  groupe: string;
  accroche: string;
  concuPour: string;
  niveaux: string[];
  sports: string[];
  modeles: Modele[];
  modeleParDefaut: string;
  typeTaille: TypeTaille;
  caracteristiques: { type: string; valeur: string }[];
  caracteristiquesFiltrees: number;
  benefices: { titre: string; texte: string }[];
  fonctionnalites: { titre: string; texte: string }[];
  geometrie: LigneGeometrie[];
  conseilTaille?: string;
  pneus?: { pressionMin?: number; pressionMax?: number; largeurMin?: number; largeurMax?: number; largeurMonte?: number; modele?: string };
  chargeMaxKg?: number;
  poids: Poids[];
  contenuBoite: string[];
  garantie: { annees: number | null; aVie: boolean; details: string[] };
  entretien: { conseils: string[]; symboles: string[]; stockage?: string; milieuSalin: boolean };
  tests?: { texte: string; labo: string[]; terrain?: string };
  notice?: string;
  piecesDetachees?: string;
  avis: { note: number; nombre: number };
  impact?: { totalKg: number; sommePostesKg: number; fiable: boolean };
  livraison: Livraison[];
  usageRestriction?: string;
  milieu: boolean;
  fraicheur: string;
  anomalies: Anomalie[];
}

export interface Signal {
  id: string;
  libelle: string;
  poids: number;
  valeur: number;
  points: number;
  explication: string;
}

export interface Score {
  total: number;
  forme: Forme;
  signaux: Signal[];
}

export type ModuleId =
  | "contexte"
  | "essentiel"
  | "taille"
  | "composants"
  | "usage"
  | "benefices"
  | "resistance"
  | "caracteristiques"
  | "disponibilite"
  | "duree"
  | "entretien"
  | "avis"
  | "pourquoi"
  | "sources";

export interface PlanModule {
  id: ModuleId;
  titre: string;
  variante: "compact" | "complet";
}

export interface Plan {
  forme: Forme;
  score: Score;
  milieu: boolean;
  promoActive: boolean;
  modules: PlanModule[];
}

export interface ConditionsSpot {
  id: string;
  nom: string;
  ville: string;
  eauC: number | null;
  airC: number | null;
  ventKmh: number | null;
  pluie72hMm: number | null;
  uvMax: number | null;
  vagueM: number | null;
}

export interface GlossaireEntree {
  terme: string;
  definition: string;
  variantes: string[];
}
