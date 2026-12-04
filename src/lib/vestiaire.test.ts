import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { BrutProduit } from "./decathlon";
import { normaliser } from "./normaliser";
import { composer } from "./plan";
import { scorer } from "./score";
import { tailleCorporelle, tailleParPointure } from "./tailles";
import { epaisseurConseillee } from "./conditions";

const lire = (f: string) => JSON.parse(readFileSync(`data/${f}`, "utf8")) as BrutProduit;
const chaussettes = normaliser(lire("chaussettes.json"));
const velo = normaliser(lire("velo.json"));
const avant = new Date("2026-12-04T03:00:00Z");
const apres = new Date("2026-12-07T10:00:00Z");

describe("extraction du vélo", () => {
  it("lit les cinq plages de taille", () => {
    const plages = Object.fromEntries(velo.modeles[0].tailles.filter((t) => t.plageCm).map((t) => [t.valeur, t.plageCm]));
    expect(plages).toEqual({ XS: [154, 165], S: [165, 173], M: [173, 180], L: [180, 188], XL: [188, 200] });
  });

  it("extrait la géométrie par taille", () => {
    const ligne = (l: string) => velo.geometrie.find((g) => g.libelle === l)?.valeurs;
    expect(ligne("Largeur du cintre")).toEqual({ XS: 400, S: 420, M: 440, L: 440, XL: 460 });
    expect(ligne("Longueur de potence")).toEqual({ XS: 60, S: 70, M: 80, L: 90, XL: 100 });
    expect(ligne("Longueur de manivelle")).toEqual({ XS: 165, S: 165, M: 172.5, L: 172.5, XL: 175 });
    expect(ligne("Hauteur de tige de selle")).toEqual({ XS: 300, S: 300, M: 350, L: 350, XL: 350 });
    expect(ligne("Poids du vélo")).toEqual({ XS: 10.5, S: 10.7, M: 10.88, L: 10.95, XL: 10.98 });
  });

  it("lit pneus, charge, garantie et contenu de la boîte", () => {
    expect(velo.pneus).toMatchObject({ pressionMin: 2.5, pressionMax: 3.5, largeurMin: 35, largeurMax: 50, largeurMonte: 45 });
    expect(velo.chargeMaxKg).toBe(110);
    expect(velo.garantie).toEqual({
      annees: 2,
      aVie: true,
      details: ["Garantie à vie pour le cadre", "5 ans pour la fourche carbone", "2 ans pour la peinture et composants"],
    });
    expect(velo.contenuBoite).toContain("1 clé dynamométrique");
    expect(velo.entretien.milieuSalin).toBe(true);
  });

  it("signale les anomalies réelles", () => {
    const codes = velo.anomalies.map((a) => a.code);
    expect(codes).toEqual(expect.arrayContaining(["taille-sans-plage", "poids-multiples", "prix-reference", "non-concerne", "impact-absent"]));
    expect(velo.caracteristiquesFiltrees).toBe(7);
  });
});

describe("extraction des chaussettes", () => {
  it("lit le lot, le prix à la paire et les pointures", () => {
    const m = chaussettes.modeles.find((x) => x.id === chaussettes.modeleParDefaut)!;
    expect(m.prix).toMatchObject({ actuel: 3.99, quantite: 3, parUnite: 1.33 });
    expect(chaussettes.typeTaille).toBe("pointure");
    expect(tailleParPointure(m.tailles, 41)?.taille).toBe("39/42");
  });

  it("refuse l'impact carbone incohérent et repère les modèles inactifs", () => {
    expect(chaussettes.impact?.fiable).toBe(false);
    expect(chaussettes.anomalies.map((a) => a.code)).toEqual(expect.arrayContaining(["impact-incoherent", "modeles-inactifs", "description-dupliquee"]));
    expect(chaussettes.modeles.filter((m) => m.enMagasinSeulement).length).toBe(2);
  });

  it("lit les tests de laboratoire", () => {
    expect(chaussettes.tests?.labo).toEqual(expect.arrayContaining(["Toxicologie", "Résistance à l’abrasion"]));
  });
});

describe("moteur Caméléon", () => {
  it("donne une forme opposée aux deux produits", () => {
    expect(scorer(chaussettes)).toMatchObject({ forme: "express" });
    expect(scorer(velo)).toMatchObject({ forme: "expert" });
    expect(scorer(chaussettes).total).toBeLessThan(20);
    expect(scorer(velo).total).toBeGreaterThan(85);
  });

  it("compose des pages différentes sans connaître les produits", () => {
    const ids = (p: typeof velo) => composer(p, { spot: null, maintenant: avant }).modules.map((m) => m.id);
    expect(ids(chaussettes)).not.toContain("composants");
    expect(ids(chaussettes)).not.toContain("taille");
    expect(ids(velo)).toEqual(expect.arrayContaining(["taille", "composants", "usage", "disponibilite"]));
    expect(ids(chaussettes).length).toBeLessThan(ids(velo).length);
  });

  it("masque la promotion après sa date de fin", () => {
    expect(composer(velo, { spot: null, maintenant: avant }).promoActive).toBe(true);
    expect(composer(velo, { spot: null, maintenant: apres }).promoActive).toBe(false);
  });

  it("trouve la forme d'un produit inconnu : des chaussons néoprène", () => {
    const brut = lire("chaussettes.json");
    const chaussons = normaliser({ ...brut, natureLabel: "chaussons de surf", webLabel: "Chaussons néoprène 5 mm", supermodelPath: "chaussons-test/_/R-p-1" });
    expect(chaussons.milieu).toBe(true);
    const plan = composer(chaussons, {
      spot: { id: "x", nom: "X", ville: "X", eauC: 13, airC: 9, ventKmh: 10, pluie72hMm: 0, uvMax: 1, vagueM: 1 },
      maintenant: avant,
    });
    expect(plan.modules[0].id).toBe("contexte");
  });
});

describe("tailles et conditions", () => {
  it("recommande L pour 1 m 82 et signale la limite S/M", () => {
    const tailles = velo.modeles[0].tailles;
    expect(tailleCorporelle(tailles, 182)).toMatchObject({ taille: "L", confiance: "haute" });
    expect(tailleCorporelle(tailles, 173)).toMatchObject({ taille: "S", voisine: "M" });
    expect(tailleCorporelle(tailles, 205)?.message).toMatch(/XXL/);
  });

  it("suit le guide Decathlon pour l'épaisseur", () => {
    expect(epaisseurConseillee(11).epaisseur).toMatch(/5\/4/);
    expect(epaisseurConseillee(15.1).epaisseur).toBe("4/3 mm ou 5/4 mm");
    expect(epaisseurConseillee(23).epaisseur).toBe("2 mm");
  });
});
