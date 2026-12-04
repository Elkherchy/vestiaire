/**
 * Extraction des tableaux cachés dans le texte libre des fiches Decathlon.
 * Ex. : « Largeur du cintre selon les tailles de vélo :\nXS - 400 mm\nM/L - 440 mm ».
 * Fonctions pures, sans connaissance du produit : elles marchent sur toute fiche du même format.
 */
import type { LigneGeometrie } from "./types";

const TAILLE = "(?:XXS|XS|S|M|L|XL|XXL|XXXL)";
const RE_PLAGE = new RegExp(`^\\s*(${TAILLE})\\s*:\\s*(\\d{2,3})\\s*[-–à]\\s*(\\d{2,3})\\s*cm`, "i");
const RE_VALEUR = new RegExp(`^\\s*(${TAILLE}(?:\\s*\\/\\s*${TAILLE})*)\\s*[-:]\\s*(\\d+(?:[.,]\\d+)?)\\s*(mm|kg|g|cm)\\b`, "i");

export const nombre = (s: string) => Number(s.replace(",", "."));

/** Plages de hauteur par taille : « XS : 154 - 165 cm ». */
export function plagesDeTaille(textes: string[]): Record<string, [number, number]> {
  const plages: Record<string, [number, number]> = {};
  for (const texte of textes) {
    for (const ligne of texte.split("\n")) {
      const m = ligne.match(RE_PLAGE);
      if (m) plages[m[1].toUpperCase()] = [Number(m[2]), Number(m[3])];
    }
  }
  return plages;
}

/** Phrase de conseil quand on hésite entre deux tailles. */
export function conseilEntreDeuxTailles(textes: string[]): string | undefined {
  for (const texte of textes) {
    const phrase = texte.split(/\n|(?<=\.)\s/).find((p) => /entre\s+(2|deux)\s+tailles/i.test(p));
    if (phrase) return phrase.trim();
  }
  return undefined;
}

/** Libellé lisible pour une série de valeurs par taille, d'après la ligne d'introduction. */
function libelleDe(intro: string, titre: string, unite: string, contexte: string): string {
  const s = `${intro} ${contexte}`.toLowerCase();
  if (/cintre/.test(intro.toLowerCase())) return "Largeur du cintre";
  if (/potence/.test(intro.toLowerCase())) return "Longueur de potence";
  if (/manivelle/.test(intro.toLowerCase())) return "Longueur de manivelle";
  if (/hauteur/.test(intro.toLowerCase()) && /tige de selle/.test(s)) return "Hauteur de tige de selle";
  if (unite === "kg" || /p[eè]se|poids/.test(s)) return "Poids du vélo";
  const propre = intro.replace(/\s*(selon|suivant).*$/i, "").replace(/:\s*$/, "").trim();
  return propre.length > 2 ? propre[0].toUpperCase() + propre.slice(1) : titre;
}

/**
 * Valeurs par taille (« XS/S - 165 mm », « M/L/XL : 350 mm »), regroupées par grandeur.
 * La ligne d'introduction la plus proche (« Longueur de potence selon la taille du vélo : ») donne le libellé.
 */
export function geometrieParTaille(fonctionnalites: { titre: string; texte: string }[]): LigneGeometrie[] {
  const lignes = new Map<string, LigneGeometrie>();
  for (const { titre, texte } of fonctionnalites) {
    let intro = "";
    const vues: string[] = [];
    for (const brute of texte.split("\n")) {
      const ligne = brute.trim();
      if (!ligne) continue;
      const m = ligne.match(RE_VALEUR);
      if (m && !RE_PLAGE.test(ligne)) {
        const unite = m[3].toLowerCase() === "kg" ? "kg" : m[3].toLowerCase();
        const libelle = libelleDe(intro, titre, unite, vues.slice(-3).join(" "));
        const cle = `${libelle}|${unite}`;
        const entree = lignes.get(cle) ?? { libelle, unite, valeurs: {} };
        for (const t of m[1].split("/")) entree.valeurs[t.trim().toUpperCase()] = nombre(m[2]);
        lignes.set(cle, entree);
      } else {
        if (/:\s*$/.test(ligne) || /selon|suivant|approximativement/i.test(ligne)) intro = ligne;
        vues.push(ligne);
      }
    }
  }
  // Une grandeur n'a de sens comme tableau que si elle varie selon au moins deux tailles.
  return [...lignes.values()].filter((l) => Object.keys(l.valeurs).length >= 2);
}

/** Pression en chambre à air : « mini : 2,5 bar […] maxi : 3.5 bar ». */
export function pressionPneus(texte: string): { min: number; max: number } | undefined {
  const min = texte.match(/mini\w*\s*:\s*(\d+(?:[.,]\d+)?)\s*bar/i);
  const max = texte.match(/maxi\w*\s*:\s*(\d+(?:[.,]\d+)?)\s*bar/i);
  return min && max ? { min: nombre(min[1]), max: nombre(max[1]) } : undefined;
}

/** Largeurs de pneus acceptées : « largeur minimum de 35 mm et maximum 50 mm » ou « jusqu'à 50mm ». */
export function largeursPneus(texte: string): { min?: number; max?: number } {
  const plage = texte.match(/minimum de\s*(\d+)\s*mm\s*et\s*maximum\s*(\d+)\s*mm/i);
  if (plage) return { min: Number(plage[1]), max: Number(plage[2]) };
  const max = texte.match(/pneus? jusqu['’]à\s*(\d+)\s*(?:mm|de)/i);
  return max ? { max: Number(max[1]) } : {};
}

/** Pneus montés : « Pneus Hutchinson Touareg 45x700mm ». */
export function pneusMontes(texte: string): { modele: string; largeur: number } | undefined {
  const m = texte.match(/Pneus?\s+([A-Z][\w'’ ]+?)\s+(\d{2})\s*x\s*(\d{3})\s*mm/);
  return m ? { modele: m[1].trim(), largeur: Number(m[2]) } : undefined;
}

/** Liste « - élément » qui suit « comprenant : ». */
export function contenuDeLaBoite(texte: string): string[] {
  const debut = texte.search(/compren\w+\s*:/i);
  if (debut < 0) return [];
  return texte
    .slice(debut)
    .split("\n")
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("-"))
    .map((l) => l.replace(/^-\s*/, "").replace(/^\w/, (c) => c.toUpperCase()));
}

/** Charge maximale en kg : « poids maximal cycliste + équipement de 110 Kg ». */
export function chargeMax(texte: string | undefined): number | undefined {
  const m = texte?.match(/(\d{2,3})\s*kg/i);
  return m ? Number(m[1]) : undefined;
}

/** Garantie : « 2\nGarantie à vie pour le cadre, 5 ans pour la fourche carbone, 2 ans pour la peinture et composants. » */
export function garantie(brut: string | undefined): { annees: number | null; aVie: boolean; details: string[] } {
  if (!brut) return { annees: null, aVie: false, details: [] };
  const [premiere, ...reste] = brut.split("\n");
  const annees = /^\d+$/.test(premiere.trim()) ? Number(premiere.trim()) : null;
  const texte = (annees === null ? brut : reste.join(" ")).trim();
  const details = texte
    ? texte
        .replace(/\.$/, "")
        .split(/,\s*/)
        .map((d) => d.trim().replace(/^\w/, (c) => c.toUpperCase()))
        .filter(Boolean)
    : [];
  return { annees, aVie: /à vie/i.test(brut), details };
}

/** Tests de laboratoire : « valider les éléments suivants : toxicologie, résistance aux UV, […] et la résistance aux lavages répétés. » */
export function testsDeLabo(texte: string | undefined): { labo: string[]; terrain?: string } {
  if (!texte) return { labo: [] };
  const liste = texte.match(/suivants?\s*:\s*([^\n.]+)/i)?.[1];
  const labo = liste
    ? liste
        .split(/,\s*|\s+et\s+(?:la\s+|le\s+|les\s+)?/)
        .map((t) => t.trim())
        .filter((t) => t.length > 2)
        .map((t) => t.replace(/^\w/, (c) => c.toUpperCase()))
    : (texte.match(/TESTS EN LABORATOIRE\s*([^\n]+)/i)?.[1]
        ?.replace(/^Norme\s+[\w ]+:\s*/i, "")
        .split(/,\s*/)
        .map((t) => t.trim().toLowerCase().replace(/^\w/, (c) => c.toUpperCase())) ?? []);
  // Phrase entière sur les tests terrain ; les mots en capitales de la fiche sont remis en minuscules.
  const ligne = texte.split(/\n|(?<=\.)\s/).find((l) => /tests? terrains?/i.test(l));
  const terrain = ligne
    ?.replace(/^\s*tests? terrains?\s*:\s*/i, "")
    .replace(/\b[A-ZÀ-Ü]{2,}\b/g, (m) => m.toLowerCase())
    .trim();
  return { labo, terrain: terrain ? terrain.replace(/^\p{Ll}/u, (c) => c.toUpperCase()) : undefined };
}

/** Norme citée (« Norme ISO 4210 »). */
export function norme(texte: string | undefined): string | undefined {
  return texte?.match(/(ISO\s*\d{3,5}(?:-\d+)?)/)?.[1];
}
