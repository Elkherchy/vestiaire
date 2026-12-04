/**
 * Recommandation de taille à partir des plages publiées par la fiche.
 */
import type { Taille } from "./types";

export interface Recommandation {
  taille: string;
  confiance: "haute" | "moyenne";
  message: string;
  voisine?: string;
}

/** Taille corporelle selon la hauteur (cm). Entre deux tailles : la fiche conseille la plus petite. */
export function tailleCorporelle(tailles: Taille[], hauteurCm: number): Recommandation | null {
  const avecPlage = tailles.filter((t): t is Taille & { plageCm: [number, number] } => Boolean(t.plageCm));
  if (!avecPlage.length || !Number.isFinite(hauteurCm)) return null;
  const min = Math.min(...avecPlage.map((t) => t.plageCm[0]));
  const max = Math.max(...avecPlage.map((t) => t.plageCm[1]));
  if (hauteurCm < min)
    return { taille: avecPlage[0].valeur, confiance: "moyenne", message: `En dessous de ${min} cm, la fiche ne publie pas de plage : essai en magasin conseillé.` };
  if (hauteurCm > max) {
    const sansPlage = tailles.filter((t) => !t.plageCm).map((t) => t.valeur);
    return {
      taille: avecPlage[avecPlage.length - 1].valeur,
      confiance: "moyenne",
      message: `Au-dessus de ${max} cm, la fiche ne publie pas de plage${sansPlage.length ? ` (la taille ${sansPlage.join(", ")} existe sans plage)` : ""} : essai en magasin conseillé.`,
    };
  }
  const dedans = avecPlage.filter((t) => hauteurCm >= t.plageCm[0] && hauteurCm <= t.plageCm[1]);
  if (dedans.length > 1)
    return {
      taille: dedans[0].valeur,
      voisine: dedans[1].valeur,
      confiance: "moyenne",
      message: `Vous êtes à la limite entre ${dedans[0].valeur} et ${dedans[1].valeur} : la plus petite donne une position plus confortable et plus maniable.`,
    };
  const t = dedans[0];
  const marge = Math.min(hauteurCm - t.plageCm[0], t.plageCm[1] - hauteurCm);
  const index = avecPlage.indexOf(t);
  const voisine = hauteurCm - t.plageCm[0] < t.plageCm[1] - hauteurCm ? avecPlage[index - 1]?.valeur : avecPlage[index + 1]?.valeur;
  return marge >= 2
    ? { taille: t.valeur, confiance: "haute", message: `${hauteurCm} cm est bien dans la plage ${t.plageCm[0]}–${t.plageCm[1]} cm.` }
    : {
        taille: t.valeur,
        voisine,
        confiance: "moyenne",
        message: `${hauteurCm} cm est en bord de plage (${t.plageCm[0]}–${t.plageCm[1]} cm) : la longueur des jambes et des bras peut faire pencher vers ${voisine ?? "une autre taille"}.`,
      };
}

/** Taille de chaussette selon la pointure. */
export function tailleParPointure(tailles: Taille[], pointure: number): Recommandation | null {
  if (!Number.isFinite(pointure)) return null;
  for (const t of tailles) {
    const couvertes = t.pointures ?? t.valeur.split("/").map(Number);
    const min = Math.min(...couvertes);
    const max = Math.max(...couvertes);
    if (pointure >= min && pointure <= max) return { taille: t.valeur, confiance: "haute", message: `Pointure ${pointure} : taille ${t.valeur}.` };
  }
  return null;
}
