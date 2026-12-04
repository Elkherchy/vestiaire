"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { mesures, preferences, type Mesures } from "@/lib/preferences";
import { tailleCorporelle, tailleParPointure, type Recommandation } from "@/lib/tailles";
import type { ConditionsSpot, Modele, Niveau, Plan, ProduitVestiaire } from "@/lib/types";

import type { Terrain } from "@/lib/usage";
export type { Terrain };

interface EtatFiche {
  produit: ProduitVestiaire;
  plan: Plan;
  spot: ConditionsSpot | null;
  niveau: Niveau;
  modele: Modele;
  choisirModele: (id: string) => void;
  mesures: Mesures;
  majMesures: (m: Partial<Mesures>) => void;
  recommandation: Recommandation | null;
  taille: string | null;
  choisirTaille: (t: string | null) => void;
  lots: number;
  choisirLots: (n: number) => void;
  terrain: Terrain;
  choisirTerrain: (t: Terrain) => void;
  bagagesKg: number;
  choisirBagages: (n: number) => void;
  urlDecathlon: string;
}

const Contexte = createContext<EtatFiche | null>(null);

export function useFiche(): EtatFiche {
  const c = useContext(Contexte);
  if (!c) throw new Error("useFiche hors d'une fiche");
  return c;
}

export function FicheFournie(props: { produit: ProduitVestiaire; plan: Plan; spot: ConditionsSpot | null; children: ReactNode }) {
  const { produit } = props;
  const prefs = preferences.useValeur();
  const mes = mesures.useValeur();
  const [modeleId, choisirModele] = useState(produit.modeleParDefaut);
  const [tailleChoisie, choisirTaille] = useState<string | null>(null);
  const [lots, choisirLots] = useState(1);
  const [terrain, choisirTerrain] = useState<Terrain>(props.spot?.pluie72hMm && props.spot.pluie72hMm >= 5 ? "boue" : "gravier");
  const [bagagesKg, choisirBagages] = useState(0);

  const modele = produit.modeles.find((m) => m.id === modeleId) ?? produit.modeles[0];
  const recommandation =
    produit.typeTaille === "pointure"
      ? mes.pointure
        ? tailleParPointure(modele.tailles, mes.pointure)
        : null
      : mes.hauteurCm
        ? tailleCorporelle(modele.tailles, mes.hauteurCm)
        : null;

  const valeur: EtatFiche = {
    produit,
    plan: props.plan,
    spot: props.spot,
    niveau: prefs.niveau,
    modele,
    choisirModele,
    mesures: mes,
    majMesures: mesures.ecrire,
    recommandation,
    taille: tailleChoisie ?? recommandation?.taille ?? null,
    choisirTaille,
    lots,
    choisirLots,
    terrain,
    choisirTerrain,
    bagagesKg,
    choisirBagages,
    urlDecathlon: modele.url ? `https://www.decathlon.fr/${modele.url}` : "https://www.decathlon.fr/",
  };
  return <Contexte.Provider value={valeur}>{props.children}</Contexte.Provider>;
}
