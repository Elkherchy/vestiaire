"use client";

import type { Niveau } from "./types";
import { creerMagasin } from "./stockage";

export interface Preferences {
  theme: "sombre" | "clair" | "systeme";
  texte: "100" | "125" | "150" | "200";
  police: "normale" | "lisible";
  espacement: "normal" | "large";
  mouvement: "normal" | "reduit";
  epure: boolean;
  niveau: Niveau;
}

export const PREFS_DEFAUT: Preferences = {
  theme: "sombre",
  texte: "100",
  police: "normale",
  espacement: "normal",
  mouvement: "normal",
  epure: false,
  niveau: "pratiquant",
};

export const CLE_PREFS = "vestiaire:prefs";

function appliquer(p: Preferences) {
  const html = document.documentElement;
  const sombre = p.theme === "clair" ? false : p.theme === "systeme" ? matchMedia("(prefers-color-scheme: dark)").matches : true;
  html.classList.toggle("dark", sombre);
  html.classList.toggle("light", !sombre);
  html.dataset.theme = sombre ? "dark" : "light";
  html.style.colorScheme = sombre ? "dark" : "light";
  html.dataset.texte = p.texte;
  html.dataset.police = p.police;
  html.dataset.espacement = p.espacement;
  html.dataset.mouvement = p.mouvement;
}

export const preferences = creerMagasin<Preferences>(CLE_PREFS, PREFS_DEFAUT, appliquer);

/** Mesures du sportif, gardées sur l'appareil et réutilisées d'une fiche à l'autre. */
export interface Mesures {
  hauteurCm: number | null;
  poidsKg: number | null;
  pointure: number | null;
}

export const mesures = creerMagasin<Mesures>("vestiaire:mesures", { hauteurCm: null, poidsKg: null, pointure: null });
