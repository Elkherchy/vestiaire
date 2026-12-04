"use client";

import {
  AlertTriangle,
  BadgeCheck,
  Bike,
  CheckCircle2,
  Droplets,
  ExternalLink,
  FileText,
  Feather,
  Recycle,
  Shield,
  Shirt,
  Thermometer,
  Waves,
  Wind,
  Wrench,
} from "lucide-react";
import { useId } from "react";
import { epaisseurConseillee } from "@/lib/combinaison";
import { dateFr, euros, nombreFr } from "@/lib/format";
import { SEUIL_EXPERT, SEUIL_EXPRESS } from "@/lib/score";
import type { PlanModule } from "@/lib/types";
import { pressionConseillee } from "@/lib/usage";
import { Choix } from "../Reglages";
import { Carte, Note, PucesTaille, Section } from "./Elements";
import { useFiche } from "./etat";
import { Texte } from "./Texte";
import { VueEclatee } from "./VueEclatee";

const lien = "font-medium text-accent-ink underline underline-offset-4 hover:no-underline";

/* ---------------- Contexte Écume ---------------- */

export function ModuleContexte({ m }: { m: PlanModule }) {
  const { produit, spot } = useFiche();
  if (!spot) return null;
  const conseils: { icone: typeof Waves; titre: string; texte: string }[] = [];
  if (spot.eauC !== null) {
    const e = epaisseurConseillee(spot.eauC);
    conseils.push({
      icone: Thermometer,
      titre: produit.milieu ? `Pour une eau à ${nombreFr(spot.eauC)} °C` : "Dans le sac, pour l’eau du jour",
      texte: `Combinaison ${e.epaisseur}, ${e.type} ; ${e.accessoires}. Repères du guide Decathlon « Comment choisir une combinaison de surf ».`,
    });
  }
  if (produit.entretien.milieuSalin && produit.entretien.stockage)
    conseils.push({ icone: Droplets, titre: "Spot côtier : la fiche le demande", texte: produit.entretien.stockage });
  if (produit.pneus?.pressionMin && spot.pluie72hMm !== null)
    conseils.push(
      spot.pluie72hMm >= 5
        ? { icone: Droplets, titre: "Chemins humides", texte: `${nombreFr(spot.pluie72hMm)} mm de pluie en 72 h : terrain « boue » présélectionné, pression vers le bas de la plage.` }
        : { icone: Bike, titre: "Chemins secs", texte: "Pas de pluie notable en 72 h : terrain « gravier » présélectionné." },
    );
  if (spot.ventKmh !== null && spot.ventKmh >= 30 && produit.famille === "materiel")
    conseils.push({ icone: Wind, titre: "Vent soutenu", texte: `${spot.ventKmh} km/h : prévoyez de la marge sur le temps de trajet.` });

  const mesuresSpot = [
    { l: "Eau", v: spot.eauC, u: "°C" },
    { l: "Air", v: spot.airC, u: "°C" },
    { l: "Vagues", v: spot.vagueM, u: "m" },
    { l: "Vent", v: spot.ventKmh, u: "km/h" },
    { l: "Pluie 72 h", v: spot.pluie72hMm, u: "mm" },
  ].filter((x) => x.v !== null);

  return (
    <Section id={m.id} titre={`${m.titre} : ${spot.nom}`} sousTitre={`Conditions du jour à ${spot.ville}, transmises par Écume.`}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <Carte className="bg-sunken">
          <dl className="chiffres grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-3">
            {mesuresSpot.map((x) => (
              <div key={x.l}>
                <dt className="text-xs text-ink-muted">{x.l}</dt>
                <dd className="titre mt-1 text-2xl">
                  {nombreFr(x.v!)}
                  <span className="ml-0.5 text-sm font-medium text-ink-muted">{x.u}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Carte>
        <ul className="grid gap-3">
          {conseils.map((c) => (
            <li key={c.titre} className="flex gap-3 rounded-2xl border border-line bg-card p-4">
              <c.icone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-ink" />
              <span>
                <strong className="block font-semibold">{c.titre}</strong>
                <span className="text-ink-muted">{c.texte}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------------- L'essentiel (pages longues, niveaux débutant et pratiquant) ---------------- */

export function ModuleEssentiel({ m }: { m: PlanModule }) {
  const { produit, niveau } = useFiche();
  if (niveau === "expert") return null;
  return (
    <Section
      id={m.id}
      titre={m.titre}
      sousTitre={niveau === "debutant" ? "Ce que ce produit change pour vous. Les mots soulignés s’expliquent d’un clic." : undefined}
    >
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {produit.benefices.map((b) => (
          <li key={b.titre} className="souleve rounded-[20px] border border-line bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent-ink">{b.titre}</p>
            <p className="mt-2 leading-relaxed">
              <Texte>{b.texte}</Texte>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------------- Taille corporelle et géométrie ---------------- */

export function ModuleTaille({ m }: { m: PlanModule }) {
  const { produit, modele, mesures, majMesures, recommandation, taille, niveau } = useFiche();
  const id = useId();
  const tailles = modele.tailles;
  const lignes = [
    { libelle: "Hauteur du cycliste", unite: "cm", valeurs: Object.fromEntries(tailles.filter((t) => t.plageCm).map((t) => [t.valeur, `${t.plageCm![0]}–${t.plageCm![1]}`])) },
    ...produit.geometrie.map((g) => ({ libelle: g.libelle, unite: g.unite, valeurs: Object.fromEntries(Object.entries(g.valeurs).map(([k, v]) => [k, nombreFr(v, 2)])) })),
  ];
  const colonnes = tailles.map((t) => t.valeur).filter((t) => lignes.some((l) => l.valeurs[t] !== undefined));
  const resume = taille
    ? produit.geometrie
        .filter((g) => g.valeurs[taille] !== undefined)
        .map((g) => `${g.libelle.toLowerCase()} ${nombreFr(g.valeurs[taille], 2)} ${g.unite}`)
        .join(", ")
    : "";

  const tableau = (
    <div className="overflow-x-auto rounded-[20px] border border-line">
      <table className="chiffres w-full min-w-[36rem] text-left text-sm">
        <caption className="sr-only">Cotes par taille{taille ? `, colonne ${taille} mise en avant` : ""}</caption>
        <thead className="bg-sunken">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">
              Cote
            </th>
            {colonnes.map((c) => (
              <th key={c} scope="col" className={`px-4 py-3 font-semibold ${c === taille ? "bg-accent text-on-accent" : ""}`}>
                {c}
                {c === taille && <span className="sr-only"> (votre taille)</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.libelle} className="border-t border-line">
              <th scope="row" className="px-4 py-3 font-medium">
                {l.libelle} <span className="text-ink-muted">({l.unite})</span>
              </th>
              {colonnes.map((c) => (
                <td key={c} className={`px-4 py-3 ${c === taille ? "bg-accent/15 font-semibold" : ""}`}>
                  {l.valeurs[c] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <Section id={m.id} titre={m.titre} sousTitre="Entrez votre hauteur : toute la page se règle sur la taille conseillée.">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <Carte className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label htmlFor={id} className="text-sm font-semibold">
              Votre hauteur (cm)
            </label>
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min={120}
              max={220}
              placeholder="ex. 182"
              value={mesures.hauteurCm ?? ""}
              onChange={(e) => majMesures({ hauteurCm: e.target.value ? Number(e.target.value) : null })}
              className="chiffres min-h-12 rounded-xl border border-line-strong bg-canvas px-4 text-lg"
            />
          </div>
          <div aria-live="polite" className="min-h-16">
            {recommandation ? (
              <>
                <p className="flex items-center gap-3">
                  <span className="titre text-4xl">{recommandation.taille}</span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${recommandation.confiance === "haute" ? "bg-ok/15 text-ok" : "bg-accent/20 text-accent-ink"}`}
                  >
                    {recommandation.confiance === "haute" ? "Taille sûre" : "À confirmer"}
                  </span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">{recommandation.message}</p>
              </>
            ) : (
              <p className="text-sm text-ink-muted">La taille conseillée s’affichera ici.</p>
            )}
          </div>
          <PucesTaille libelle="Ou choisissez une taille" />
          {produit.conseilTaille && (
            <blockquote className="border-l-4 border-accent pl-4 text-sm leading-relaxed text-ink-muted">
              {produit.conseilTaille}
              <footer className="mt-1 text-xs">— la fiche Decathlon</footer>
            </blockquote>
          )}
        </Carte>
        <div className="flex flex-col gap-4">
          {taille && resume && (
            <p className="rounded-2xl bg-sunken p-4 leading-relaxed">
              <strong>En {taille}</strong> : {resume}.
            </p>
          )}
          {niveau === "debutant" ? (
            <details className="group rounded-[20px] border border-line">
              <summary className="cursor-pointer list-none rounded-[20px] px-5 py-4 font-semibold">Voir toutes les cotes par taille</summary>
              <div className="p-3 pt-0">{tableau}</div>
            </details>
          ) : (
            tableau
          )}
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Composants ---------------- */

export function ModuleComposants({ m }: { m: PlanModule }) {
  return (
    <Section id={m.id} titre={m.titre} sousTitre="Touchez un numéro : la fiche détaille la pièce.">
      <VueEclatee />
    </Section>
  );
}

/* ---------------- Charge, pneus, terrain ---------------- */

export function ModuleUsage({ m }: { m: PlanModule }) {
  const { produit, mesures, majMesures, terrain, choisirTerrain, bagagesKg, choisirBagages } = useFiche();
  const idPoids = useId();
  const idBagages = useId();
  const poids = mesures.poidsKg ?? 0;
  const total = poids + bagagesKg;
  const max = produit.chargeMaxKg;
  const reste = max ? max - total : null;
  const pneus = produit.pneus;
  const pression =
    pneus?.pressionMin && pneus.pressionMax && poids
      ? pressionConseillee({ min: pneus.pressionMin, max: pneus.pressionMax, chargeKg: total, chargeMaxKg: max, terrain })
      : null;

  return (
    <Section id={m.id} titre={m.titre}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {max && (
          <Carte className="flex flex-col gap-4">
            <h3 className="titre text-lg">Charge maximale : {max} kg</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <label htmlFor={idPoids} className="text-sm font-semibold">
                  Votre poids (kg)
                </label>
                <input
                  id={idPoids}
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={200}
                  placeholder="ex. 78"
                  value={mesures.poidsKg ?? ""}
                  onChange={(e) => majMesures({ poidsKg: e.target.value ? Number(e.target.value) : null })}
                  className="chiffres min-h-12 rounded-xl border border-line-strong bg-canvas px-4"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor={idBagages} className="text-sm font-semibold">
                  Sacoches et matériel (kg)
                </label>
                <input
                  id={idBagages}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={80}
                  value={bagagesKg}
                  onChange={(e) => choisirBagages(Number(e.target.value) || 0)}
                  className="chiffres min-h-12 rounded-xl border border-line-strong bg-canvas px-4"
                />
              </div>
            </div>
            <div>
              <div
                className="h-3 overflow-hidden rounded-full bg-sunken"
                role="meter"
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Math.min(total, max)}
                aria-label="Charge totale"
              >
                <div className={`h-full rounded-full ${reste !== null && reste < 0 ? "bg-danger" : "bg-accent"}`} style={{ width: `${Math.min(100, (total / max) * 100)}%` }} />
              </div>
              <p aria-live="polite" className="chiffres mt-2 text-sm">
                {!poids ? (
                  <span className="text-ink-muted">Entrez votre poids pour vérifier la charge.</span>
                ) : reste !== null && reste < 0 ? (
                  <span className="flex items-center gap-1.5 font-semibold text-danger">
                    <AlertTriangle aria-hidden="true" className="size-4" /> {total} kg : {Math.abs(reste)} kg de trop.
                  </span>
                ) : (
                  <span>
                    {total} kg sur {max} : <strong>il reste {reste} kg</strong> pour l’équipement.
                  </span>
                )}
              </p>
            </div>
            {produit.usageRestriction && <p className="text-xs text-ink-muted">Fiche : « {produit.usageRestriction} »</p>}
          </Carte>
        )}
        {pneus && (
          <Carte className="flex flex-col gap-4">
            <h3 className="titre text-lg">Pneus et pression</h3>
            <Choix
              label="Terrain du jour"
              valeur={terrain}
              onChange={choisirTerrain}
              options={[
                { id: "route", label: "Route" },
                { id: "gravier", label: "Gravier" },
                { id: "boue", label: "Boue, sable" },
              ]}
            />
            <p aria-live="polite" className="chiffres">
              {pression ? (
                <>
                  <span className="titre text-3xl">≈ {nombreFr(pression)} bar</span>
                  <span className="block text-sm text-ink-muted">
                    Estimation dans la plage de la fiche ({nombreFr(pneus.pressionMin!)}–{nombreFr(pneus.pressionMax!)} bar en chambre à air), à ajuster à votre ressenti.
                  </span>
                </>
              ) : (
                <span className="text-sm text-ink-muted">
                  Plage de la fiche : {pneus.pressionMin && pneus.pressionMax ? `${nombreFr(pneus.pressionMin)} à ${nombreFr(pneus.pressionMax)} bar` : "non précisée"}. Entrez votre poids pour une estimation.
                </span>
              )}
            </p>
            <ul className="space-y-1.5 text-sm">
              {pneus.modele && (
                <li>
                  Montés : <strong>{pneus.modele}</strong> {pneus.largeurMonte ? `${pneus.largeurMonte} mm` : ""}
                </li>
              )}
              {pneus.largeurMax && (
                <li>
                  Le cadre accepte des pneus {pneus.largeurMin ? `de ${pneus.largeurMin} ` : "jusqu’"}
                  {pneus.largeurMin ? "à " : "à "}
                  {pneus.largeurMax} mm
                </li>
              )}
              {produit.fonctionnalites.some((f) => /tubeless/i.test(f.texte)) && (
                <li>
                  <Texte>Roues tubeless ready (kit non fourni)</Texte>
                </li>
              )}
            </ul>
          </Carte>
        )}
        {produit.contenuBoite.length > 0 && (
          <Carte className="lg:col-span-2">
            <h3 className="titre text-lg">Dans la boîte</h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {produit.contenuBoite.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                  <Texte>{c}</Texte>
                </li>
              ))}
            </ul>
          </Carte>
        )}
      </div>
    </Section>
  );
}

/* ---------------- Bénéfices (pages courtes) ---------------- */

const icone = (titre: string) => (/r[ée]sist|frott|renfor/i.test(titre) ? Shield : /irrit|confort|douceur/i.test(titre) ? Feather : /maintien|tient/i.test(titre) ? Shirt : BadgeCheck);

export function ModuleBenefices({ m }: { m: PlanModule }) {
  const { produit } = useFiche();
  return (
    <Section id={m.id} titre={m.titre}>
      <ul className="grid gap-3 sm:grid-cols-3">
        {produit.benefices.map((b) => {
          const I = icone(b.titre);
          return (
            <li key={b.titre} className="souleve rounded-[20px] border border-line bg-card p-5">
              <I aria-hidden="true" className="size-6 text-accent-ink" />
              <p className="mt-3 font-semibold">{b.titre}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                <Texte>{b.texte}</Texte>
              </p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/* ---------------- Résistance ---------------- */

export function ModuleResistance({ m }: { m: PlanModule }) {
  const { produit } = useFiche();
  const t = produit.tests;
  if (!t) return null;
  return (
    <Section id={m.id} titre={m.titre}>
      <Carte>
        <p className="text-sm font-semibold">Testées en laboratoire avant la vente :</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {t.labo.map((l) => (
            <li key={l} className="flex items-center gap-1.5 rounded-full bg-sunken px-3 py-1.5 text-sm">
              <CheckCircle2 aria-hidden="true" className="size-4 text-accent-ink" />
              {l}
            </li>
          ))}
        </ul>
        {t.terrain && <p className="mt-4 text-sm text-ink-muted">{t.terrain}</p>}
      </Carte>
    </Section>
  );
}

/* ---------------- Fiche technique ---------------- */

export function ModuleCaracteristiques({ m }: { m: PlanModule }) {
  const { produit, niveau } = useFiche();
  const ouvert = niveau === "expert";
  return (
    <Section id={m.id} titre={m.titre} sousTitre={`${produit.caracteristiquesFiltrees ? `${produit.caracteristiquesFiltrees} champs « non concerné » masqués. ` : ""}${produit.fonctionnalites.length} blocs de la fiche.`}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        {produit.caracteristiques.length > 0 && (
          <dl className="h-fit divide-y divide-line rounded-[20px] border border-line bg-card">
            {produit.caracteristiques.map((c) => (
              <div key={`${c.type}-${c.valeur}`} className="grid grid-cols-2 gap-3 px-5 py-3 text-sm">
                <dt className="text-ink-muted">{c.type}</dt>
                <dd className="font-medium">{c.valeur}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="flex flex-col gap-2">
          {produit.fonctionnalites.map((f) => (
            <details key={f.titre} open={ouvert} className="rounded-2xl border border-line bg-card">
              <summary className="cursor-pointer rounded-2xl px-5 py-4 font-semibold">{f.titre.charAt(0) + f.titre.slice(1).toLowerCase()}</summary>
              <p className="px-5 pb-5 leading-relaxed text-ink-muted">
                <Texte>{f.texte}</Texte>
              </p>
            </details>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Disponibilité ---------------- */

export function ModuleDisponibilite({ m }: { m: PlanModule }) {
  const { produit, modele, taille } = useFiche();
  return (
    <Section id={m.id} titre={m.titre} sousTitre={`Données de la fiche au ${dateFr(produit.fraicheur)}.`}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
        <div className="overflow-x-auto rounded-[20px] border border-line">
          <table className="chiffres w-full min-w-[30rem] text-left text-sm">
            <caption className="sr-only">Disponibilité par taille, coloris {modele.couleur.nom}</caption>
            <thead className="bg-sunken">
              <tr>
                <th scope="col" className="px-4 py-3">Taille</th>
                <th scope="col" className="px-4 py-3">En ligne</th>
                <th scope="col" className="px-4 py-3">Magasins avec stock</th>
                <th scope="col" className="px-4 py-3">Livraison</th>
              </tr>
            </thead>
            <tbody>
              {modele.tailles.map((t) => (
                <tr key={t.valeur} className={`border-t border-line ${t.valeur === taille ? "bg-accent/15" : ""}`}>
                  <th scope="row" className="px-4 py-3 font-semibold">
                    {t.valeur}
                    {t.valeur === taille && <span className="sr-only"> (votre taille)</span>}
                    {t.finDeSerie && <span className="ml-2 rounded-full bg-sunken px-2 py-0.5 text-xs font-medium text-ink-muted">fin de série</span>}
                  </th>
                  <td className="px-4 py-3">{t.enLigne ? "Oui" : "Non"}</td>
                  <td className="px-4 py-3">{t.magasins}</td>
                  <td className="px-4 py-3">{t.livraisonH ? (t.livraisonH <= 48 ? `${t.livraisonH} h` : `${Math.round(t.livraisonH / 24)} jours`) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3">
          {produit.livraison.map((l) => (
            <Carte key={l.type} className="p-4 sm:p-5">
              <p className="font-semibold">{l.type === "retrait" ? "Retrait en magasin" : "Livraison à domicile"}</p>
              <p className="chiffres text-sm text-ink-muted">
                {l.cout ? euros(l.cout) : "Gratuit"} · à partir de {l.delaiH} h
              </p>
            </Carte>
          ))}
          {produit.famille === "materiel" && (
            <Carte className="p-4 sm:p-5">
              <p className="flex items-center gap-2 font-semibold">
                <Wrench aria-hidden="true" className="size-4 text-accent-ink" /> Atelier
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                Révision, réglages et réparations en atelier Decathlon. Prise de rendez-vous en ligne dans une partie des magasins.
              </p>
              <a href="https://support.decathlon.fr/prestations-velo" target="_blank" rel="noopener noreferrer" className={`mt-2 inline-flex items-center gap-1 text-sm ${lien}`}>
                Prendre rendez-vous <ExternalLink aria-hidden="true" className="size-3.5" />
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            </Carte>
          )}
          <p className="text-xs text-ink-muted">La fiche donne des codes magasin sans nom ni adresse : seul leur nombre est affiché.</p>
        </div>
      </div>
    </Section>
  );
}

/* ---------------- Durée de vie, Seconde Vie ---------------- */

export function ModuleDuree({ m }: { m: PlanModule }) {
  const { produit, modele } = useFiche();
  const g = produit.garantie;
  const materiel = produit.famille === "materiel";
  const carbone = /carbone/i.test(modele.libelle) || produit.caracteristiques.some((c) => /cadre/i.test(c.type) && /carbone/i.test(c.valeur));
  if (m.variante === "compact")
    return (
      <Section id={m.id} titre={m.titre}>
        <Carte className="flex items-start gap-3">
          <Shield aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent-ink" />
          <p>
            Garantie {g.annees ?? "?"} an{(g.annees ?? 0) > 1 ? "s" : ""}.{" "}
            {produit.tests?.labo.some((l) => /lavage/i.test(l)) && "Résistance aux lavages répétés testée en laboratoire."}
          </p>
        </Carte>
      </Section>
    );
  return (
    <Section id={m.id} titre={m.titre} sousTitre="Garanties, pièces, entretien et revente : ce qui prolonge la vie du produit.">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Carte>
          <Shield aria-hidden="true" className="size-6 text-accent-ink" />
          <h3 className="titre mt-3 text-lg">Garanties</h3>
          <ul className="mt-2 space-y-1.5">
            {g.details.length ? g.details.map((d) => <li key={d}>{d}</li>) : <li>Garantie {g.annees} an(s)</li>}
          </ul>
          {g.aVie && materiel && (
            <p className="mt-3 text-sm text-ink-muted">Selon les conditions Decathlon : facture d’origine, entretien selon la notice, cadres hors carbone.</p>
          )}
        </Carte>
        {materiel && (
          <Carte>
            <Recycle aria-hidden="true" className="size-6 text-accent-ink" />
            <h3 className="titre mt-3 text-lg">Seconde Vie</h3>
            <p className="mt-2">
              {carbone
                ? "Les cadres carbone ne sont pas repris."
                : "Decathlon reprend les vélos hors cadre carbone : ce cadre est en aluminium. Estimation en ligne, politique fixée par chaque magasin."}
            </p>
            <p className="mt-2 text-sm text-ink-muted">Les vélos reconditionnés vendus par Decathlon sont garantis 2 ans.</p>
            <a href="https://www.decathlon.fr/reprise-velo_lp-17TL6E" target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex items-center gap-1 text-sm ${lien}`}>
              Estimer la reprise <ExternalLink aria-hidden="true" className="size-3.5" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          </Carte>
        )}
        {materiel && (
          <Carte>
            <Bike aria-hidden="true" className="size-6 text-accent-ink" />
            <h3 className="titre mt-3 text-lg">Passeport Vélo</h3>
            <p className="mt-2">
              Si le cadre porte un QR code « informations et services » : pièces compatibles, carnet d’entretien de l’atelier, identification antivol et transfert
              de propriété à la revente.
            </p>
            <a href="https://conseilsport.decathlon.fr/passeport-produit-velo" target="_blank" rel="noopener noreferrer" className={`mt-3 inline-flex items-center gap-1 text-sm ${lien}`}>
              En savoir plus <ExternalLink aria-hidden="true" className="size-3.5" />
              <span className="sr-only">(nouvel onglet)</span>
            </a>
          </Carte>
        )}
        {(produit.notice || (materiel && produit.piecesDetachees)) && (
          <Carte>
            <FileText aria-hidden="true" className="size-6 text-accent-ink" />
            <h3 className="titre mt-3 text-lg">Notice et pièces</h3>
            <ul className="mt-2 space-y-2">
              {produit.notice && (
                <li>
                  <a href={produit.notice} target="_blank" rel="noopener noreferrer" className={lien}>
                    Notice d’utilisation (PDF)<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              )}
              {materiel && produit.piecesDetachees && (
                <li>
                  <a href={produit.piecesDetachees} target="_blank" rel="noopener noreferrer" className={lien}>
                    Pièces détachées du modèle<span className="sr-only"> (nouvel onglet)</span>
                  </a>
                </li>
              )}
            </ul>
          </Carte>
        )}
      </div>
    </Section>
  );
}

/* ---------------- Entretien ---------------- */

export function ModuleEntretien({ m }: { m: PlanModule }) {
  const { produit, spot } = useFiche();
  const e = produit.entretien;
  return (
    <Section id={m.id} titre={m.titre}>
      <div className={m.variante === "compact" ? "" : "grid gap-4 md:grid-cols-2"}>
        <Carte>
          <ul className="space-y-2">
            {e.conseils.map((c) => (
              <li key={c} className="flex items-start gap-2">
                <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                <Texte>{c}</Texte>
              </li>
            ))}
            {e.stockage && (
              <li className={`flex items-start gap-2 ${spot && e.milieuSalin ? "rounded-xl bg-accent/15 p-3 font-medium" : ""}`}>
                <Waves aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                <span>{e.stockage}</span>
              </li>
            )}
          </ul>
        </Carte>
        {e.symboles.length > 0 && (
          <Carte className={m.variante === "compact" ? "mt-3" : ""}>
            <p className="text-sm font-semibold">Symboles d’entretien</p>
            <ul className="mt-2 space-y-1 text-sm text-ink-muted">
              {e.symboles.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </Carte>
        )}
      </div>
    </Section>
  );
}

/* ---------------- Avis ---------------- */

export function ModuleAvis({ m }: { m: PlanModule }) {
  const { produit } = useFiche();
  return (
    <Section id={m.id} titre={m.titre}>
      <Carte className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Note grande />
        <p className="max-w-md text-sm text-ink-muted">
          La fiche fournie contient la note et le nombre d’avis ({produit.avis.nombre.toLocaleString("fr-FR")}), pas leurs textes : le tri des avis par profil
          attend un corpus.
        </p>
      </Carte>
    </Section>
  );
}

/* ---------------- Pourquoi cette forme ---------------- */

export function ModulePourquoi({ m }: { m: PlanModule }) {
  const { plan } = useFiche();
  const { score } = plan;
  return (
    <Section
      id={m.id}
      titre={m.titre}
      sousTitre={`Le moteur Caméléon ne connaît pas ce produit : il lit cinq signaux dans la fiche. Sous ${SEUIL_EXPRESS}, page Express ; au-dessus de ${SEUIL_EXPERT}, page Expert ; entre les deux, Équilibre.`}
    >
      <Carte>
        <p className="chiffres flex items-baseline gap-2">
          <span className="titre text-5xl">{score.total}</span>
          <span className="text-ink-muted">/ 100 · page {score.forme === "express" ? "Express" : score.forme === "expert" ? "Expert" : "Équilibre"}</span>
        </p>
        <ul className="mt-5 space-y-4">
          {score.signaux.map((s) => (
            <li key={s.id}>
              <div className="chiffres flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">{s.libelle}</span>
                <span className="text-ink-muted">
                  {nombreFr(s.points)} / {s.poids}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
                <div className="h-full rounded-full bg-accent" style={{ width: `${s.valeur * 100}%` }} />
              </div>
              <p className="mt-1 text-sm text-ink-muted">{s.explication}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm">
          Essayez avec une autre fiche dans le{" "}
          <a href="/jury" className={lien}>
            mode jury
          </a>
          .
        </p>
      </Carte>
    </Section>
  );
}

/* ---------------- Sources ---------------- */

export function ModuleSources({ m }: { m: PlanModule }) {
  const { produit, spot } = useFiche();
  return (
    <Section id={m.id} titre={m.titre}>
      <Carte>
        <p>
          Fiche produit Decathlon (supermodèle {produit.id}), données du {dateFr(produit.fraicheur)}, importées dans la base de Vestiaire.
          {spot && " Conditions du spot : API d’Écume, à l’instant du chargement."}
        </p>
        <h3 className="mt-5 font-semibold">Ce que nous avons corrigé ou écarté</h3>
        <ul className="mt-2 space-y-3">
          {produit.anomalies.map((a) => (
            <li key={a.code} className="text-sm">
              <span className="block">{a.message}</span>
              <span className="block text-ink-muted">→ {a.regle}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm">
          <a href={`/api/produits/${produit.slug}?brut=1`} className={lien}>
            Fiche brute (JSON)
          </a>{" "}
          ·{" "}
          <a href={`/api/produits/${produit.slug}`} className={lien}>
            Produit normalisé et plan de page (JSON)
          </a>
        </p>
      </Carte>
    </Section>
  );
}
