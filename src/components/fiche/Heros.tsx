"use client";

import { Truck } from "lucide-react";
import { buttonStyles } from "@/components/ui/styles";
import { useId } from "react";
import { euros } from "@/lib/format";
import { Choix } from "../Reglages";
import { Ecouter } from "./Ecouter";
import { Coloris, Galerie, LienDecathlon, Note, Prix, PucesTaille, TitreAnime } from "./Elements";
import { useFiche } from "./etat";
import { Texte } from "./Texte";

function Surtitre() {
  const { produit, plan } = useFiche();
  const forme = plan.milieu ? "Conditions" : plan.forme === "express" ? "Express" : plan.forme === "expert" ? "Expert" : "Équilibre";
  return (
    <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
      <span>{produit.marque}</span>
      <span aria-hidden="true">·</span>
      <span>{produit.nature}</span>
      <a href="#pourquoi" className="ml-1 rounded-full bg-accent px-2.5 py-1 normal-case tracking-normal text-on-accent hover:brightness-105">
        Page {forme} · {plan.score.total}/100
      </a>
    </p>
  );
}

/** Pointure → taille, annoncé une fois aux lecteurs d'écran. */
function Pointure() {
  const { mesures, majMesures, recommandation } = useFiche();
  const id = useId();
  return (
    <div className="grid gap-3 sm:grid-cols-[10rem_1fr] sm:items-end">
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          Votre pointure
        </label>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={30}
          max={52}
          value={mesures.pointure ?? ""}
          onChange={(e) => majMesures({ pointure: e.target.value ? Number(e.target.value) : null })}
          placeholder="ex. 41"
          className="chiffres min-h-12 rounded-xl border border-line-strong bg-card px-4 text-lg"
        />
      </div>
      <p aria-live="polite" className="min-h-6 text-sm text-ink-muted">
        {recommandation ? (
          <>
            Taille conseillée : <strong className="text-base text-ink">{recommandation.taille}</strong>
          </>
        ) : mesures.pointure ? (
          "Pointure hors des tailles proposées."
        ) : (
          "Entrez votre pointure, la taille se choisit seule."
        )}
      </p>
    </div>
  );
}

function Lots() {
  const { modele, lots, choisirLots } = useFiche();
  const q = modele.prix.quantite;
  if (!q) return null;
  return (
    <Choix
      label="Combien de paires ?"
      valeur={String(lots)}
      onChange={(v) => choisirLots(Number(v))}
      options={[1, 2, 3].map((n) => ({ id: String(n), label: `${n * q} paires`, detail: euros(n * modele.prix.actuel) }))}
    />
  );
}

function Livraison() {
  const { produit, modele, taille } = useFiche();
  const t = modele.tailles.find((x) => x.valeur === taille);
  const retrait = produit.livraison.find((l) => l.type === "retrait");
  const domicile = produit.livraison.find((l) => l.type === "domicile");
  return (
    <p className="flex items-start gap-2 text-sm text-ink-muted">
      <Truck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        {t && !t.enLigne ? `Taille ${t.valeur} indisponible en ligne. ` : null}
        {retrait && `Retrait en magasin ${retrait.cout ? euros(retrait.cout) : "gratuit"} sous ${retrait.delaiH} h`}
        {retrait && domicile && " · "}
        {domicile && `livraison ${euros(domicile.cout)}${t?.livraisonH ? ` sous ${Math.round(t.livraisonH / 24)} j` : ""}`}
        {!t && modele.tailles.some((x) => x.magasins > 0) && ` · en stock dans ${Math.max(...modele.tailles.map((x) => x.magasins))} magasins`}
      </span>
    </p>
  );
}

export function HeroExpress({ script }: { script: string }) {
  const { produit } = useFiche();
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-12">
      <Galerie compacte />
      <div className="flex flex-col gap-5">
        <Surtitre />
        <TitreAnime texte={produit.nom} className="text-4xl sm:text-5xl" />
        <ul className="flex flex-wrap gap-1.5" aria-label="Sports">
          {produit.sports.slice(0, 4).map((s) => (
            <li key={s} className="rounded-full border border-line px-2.5 py-1 text-xs font-medium text-ink-muted">
              {s}
            </li>
          ))}
          {produit.sports.length > 4 && <li className="px-1 py-1 text-xs text-ink-muted">+ {produit.sports.length - 4} sports</li>}
        </ul>
        <Note grande />
        <Prix grand />
        <Coloris />
        <Pointure />
        <PucesTaille libelle="Taille" />
        <Lots />
        <div className="flex flex-col gap-3">
          <LienDecathlon />
          <Livraison />
        </div>
        <Ecouter script={script} />
      </div>
    </div>
  );
}

export function HeroExpert({ script }: { script: string }) {
  const { produit, plan } = useFiche();
  const puces = produit.caracteristiques.filter((c) => !/niveau|style|connect|assistance/i.test(c.type)).slice(0, 6);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
      <Galerie />
      <div className="flex flex-col gap-5">
        <Surtitre />
        <TitreAnime texte={produit.nom} className="text-4xl sm:text-5xl lg:text-6xl" />
        {produit.accroche && (
          <p className="text-lg leading-relaxed text-ink-muted">
            <Texte>{produit.accroche}</Texte>
          </p>
        )}
        {puces.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Caractéristiques clés">
            {puces.map((c) => (
              <li key={`${c.type}-${c.valeur}`} className="rounded-xl border border-line bg-card px-3 py-2 text-sm">
                <span className="block text-xs text-ink-muted">{c.type}</span>
                <span className="font-semibold">{c.valeur}</span>
              </li>
            ))}
          </ul>
        )}
        <Note />
        <Prix grand />
        <Coloris />
        <div className="flex flex-wrap gap-3">
          {plan.modules.some((m) => m.id === "taille") && (
            <a href="#taille" className={buttonStyles()}>
              Trouver ma taille
            </a>
          )}
          <LienDecathlon plein={!plan.modules.some((m) => m.id === "taille")} />
        </div>
        <Livraison />
        <Ecouter script={script} />
      </div>
    </div>
  );
}

/** Sommaire des sections, pour les pages longues. */
export function Sommaire() {
  const { plan, modele, taille } = useFiche();
  return (
    <nav aria-label="Sommaire de la fiche" className="sticky top-[var(--entete,5rem)] z-30 -mx-4 flex items-center gap-4 border-y border-line bg-canvas/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6">
      <ul className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
        {plan.modules.map((m) => (
          <li key={m.id} className="shrink-0">
            <a href={`#${m.id}`} className="block rounded-full px-3 py-2 text-sm font-medium text-ink-muted hover:bg-sunken hover:text-ink">
              {m.titre.replace(/\s*\?$/, "")}
            </a>
          </li>
        ))}
      </ul>
      {/* Sur grand écran, la barre d'achat du bas disparaît : l'achat reste à portée ici. */}
      <div className="hidden shrink-0 items-center gap-3 lg:flex">
        <span className="chiffres text-sm font-semibold">
          {taille ? `${taille} · ` : ""}
          {euros(modele.prix.actuel)}
        </span>
        <LienDecathlon libelle="Acheter" />
      </div>
    </nav>
  );
}

/** Barre d'achat : fixe en bas sur téléphone (et sur toutes les tailles en Express). */
export function BarreAchat() {
  const { plan, modele, lots, taille } = useFiche();
  const express = plan.forme === "express";
  const q = modele.prix.quantite;
  const resume = q
    ? `${lots * q} paires${taille ? ` · ${taille}` : ""} · ${euros(lots * modele.prix.actuel)}`
    : `${taille ? `Taille ${taille}` : "Taille à choisir"} · ${euros(modele.prix.actuel)}`;
  return (
    <div className={`purchase-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/92 backdrop-blur-md ${express ? "" : "lg:hidden"}`}>
      <div className="mx-auto flex h-[var(--barre-achat)] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <p className="chiffres min-w-0 truncate text-sm font-semibold sm:text-base" aria-live="polite">
          {resume}
        </p>
        <LienDecathlon libelle="Acheter" />
      </div>
    </div>
  );
}
