"use client";

import type { ComponentType } from "react";
import { euros, nombreFr } from "@/lib/format";
import { preferences } from "@/lib/preferences";
import type { ConditionsSpot, GlossaireEntree, ModuleId, Niveau, Plan, PlanModule, ProduitVestiaire } from "@/lib/types";
import { FicheFournie } from "./etat";
import { BarreAchat, HeroExpert, HeroExpress, Sommaire } from "./Heros";
import {
  ModuleAvis,
  ModuleBenefices,
  ModuleCaracteristiques,
  ModuleComposants,
  ModuleContexte,
  ModuleDisponibilite,
  ModuleDuree,
  ModuleEntretien,
  ModuleEssentiel,
  ModulePourquoi,
  ModuleResistance,
  ModuleSources,
  ModuleTaille,
  ModuleUsage,
} from "./Modules";
import { GlossaireFourni } from "./Texte";
import { VueEpuree } from "./VueEpuree";

const COMPOSANTS: Record<ModuleId, ComponentType<{ m: PlanModule }>> = {
  contexte: ModuleContexte,
  essentiel: ModuleEssentiel,
  taille: ModuleTaille,
  composants: ModuleComposants,
  usage: ModuleUsage,
  benefices: ModuleBenefices,
  resistance: ModuleResistance,
  caracteristiques: ModuleCaracteristiques,
  disponibilite: ModuleDisponibilite,
  duree: ModuleDuree,
  entretien: ModuleEntretien,
  avis: ModuleAvis,
  pourquoi: ModulePourquoi,
  sources: ModuleSources,
};

/** Résumé lu par la synthèse vocale : court pour un produit simple, plus complet pour un produit engageant. */
export function scriptAudio(p: ProduitVestiaire, plan: Plan, niveau: Niveau): string {
  const modele = p.modeles.find((m) => m.id === p.modeleParDefaut) ?? p.modeles[0];
  const prix = modele?.prix;
  const morceaux = [p.nom + "."];
  if (prix?.parUnite && prix.quantite) morceaux.push(`${euros(prix.parUnite)} la paire, vendues par lot de ${prix.quantite} à ${euros(prix.actuel)}.`);
  else if (prix) morceaux.push(`Prix : ${euros(prix.actuel)}${plan.promoActive && prix.reference ? `, au lieu de ${euros(prix.reference)}` : ""}.`);
  if (plan.forme === "express") {
    morceaux.push(...p.benefices.map((b) => `${b.titre} : ${b.texte}`));
  } else {
    if (p.accroche) morceaux.push(p.accroche);
    const benefices = niveau === "expert" ? p.benefices : p.benefices.slice(0, 3);
    morceaux.push(...benefices.map((b) => `${b.titre} : ${b.texte}.`));
    const plages = modele?.tailles.filter((t) => t.plageCm) ?? [];
    if (plages.length) morceaux.push(`Tailles de ${plages[0].valeur} à ${plages[plages.length - 1].valeur}, pour une hauteur de ${plages[0].plageCm![0]} à ${plages[plages.length - 1].plageCm![1]} centimètres.`);
    if (p.chargeMaxKg) morceaux.push(`Charge maximale : ${p.chargeMaxKg} kilos, cycliste et équipement compris.`);
    if (p.garantie.details.length) morceaux.push(`Garanties : ${p.garantie.details.join(", ")}.`);
  }
  if (p.avis.nombre) morceaux.push(`Note de ${nombreFr(p.avis.note, 1)} sur 5, sur ${p.avis.nombre} avis.`);
  return morceaux.join(" ").replace(/\n+/g, " ");
}

export function FicheProduit(props: {
  produit: ProduitVestiaire;
  plan: Plan;
  glossaire: GlossaireEntree[];
  spot: ConditionsSpot | null;
  enTete?: React.ReactNode;
}) {
  const { produit, plan } = props;
  const prefs = preferences.useValeur();
  const longue = plan.forme !== "express";
  const script = scriptAudio(produit, plan, prefs.niveau);

  return (
    <FicheFournie produit={produit} plan={plan} spot={props.spot}>
      <GlossaireFourni entrees={props.glossaire} actif={prefs.niveau === "debutant"}>
        <div data-forme={plan.forme} data-milieu={plan.milieu ? "1" : undefined} className="pb-[calc(var(--barre-achat)+2rem)]">
          {prefs.epure ? (
            <VueEpuree script={script} />
          ) : (
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              {props.enTete}
              <div className="pt-6 sm:pt-10">{longue ? <HeroExpert script={script} /> : <HeroExpress script={script} />}</div>
              {longue && (
                <div className="mt-10">
                  <Sommaire />
                </div>
              )}
              <div className={`flex flex-col ${longue ? "mt-12 gap-16 sm:gap-20" : "mt-14 gap-12"}`}>
                {plan.modules.map((m) => {
                  const Composant = COMPOSANTS[m.id];
                  return <Composant key={m.id} m={m} />;
                })}
              </div>
            </div>
          )}
          <BarreAchat />
        </div>
      </GlossaireFourni>
    </FicheFournie>
  );
}
