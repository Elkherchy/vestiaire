"use client";

import { Card } from "@/components/ui/Card";
import { ChoiceGroup } from "@/components/ui/ChoiceGroup";
import { buttonStyles } from "@/components/ui/styles";
import { ExternalLink, Star } from "lucide-react";
import Image from "next/image";
import { Fragment, useState, type ReactNode } from "react";
import { euros, finPromoFr, nombreFr } from "@/lib/format";
import { useFiche } from "./etat";

/** Titre dont les mots montent derrière un masque, un par un. */
export function TitreAnime({ texte, className, niveau = 1 }: { texte: string; className?: string; niveau?: 1 | 2 }) {
  const Balise = niveau === 1 ? "h1" : "h2";
  return (
    <Balise className={`titre ${className ?? ""}`}>
      <span className="sr-only">{texte}</span>
      {/* L'espace reste hors du masque (inline-block), sinon il disparaît. */}
      <span aria-hidden="true">
        {texte.split(" ").map((mot, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="mot-masque">
              <span className="mot" style={{ animationDelay: `${i * 60}ms` }}>
                {mot}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </Balise>
  );
}

export function Section({ id, titre, children, sousTitre, className }: { id: string; titre: string; sousTitre?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-titre`} className={`apparait scroll-mt-28 ${className ?? ""}`}>
      <h2 id={`${id}-titre`} className="titre text-2xl sm:text-3xl">
        {titre}
      </h2>
      {sousTitre && <p className="mt-2 max-w-2xl text-ink-muted">{sousTitre}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Carte({ children, className }: { children: ReactNode; className?: string }) {
  return <Card className={`p-5 sm:p-6 ${className ?? ""}`}>{children}</Card>;
}

export function Note({ grande }: { grande?: boolean }) {
  const { produit } = useFiche();
  const { note, nombre } = produit.avis;
  if (!nombre) return null;
  const pleines = Math.round(note);
  return (
    <p className={`flex items-center gap-2 ${grande ? "text-base" : "text-sm"}`}>
      <span className="flex text-accent-ink" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <Star key={i} className={`${grande ? "size-5" : "size-4"} ${i < pleines ? "fill-current" : "opacity-35"}`} />
        ))}
      </span>
      <span className="chiffres">
        <strong className="font-semibold">{nombreFr(note, 2)}</strong>
        <span className="text-ink-muted">
          {" "}
          sur 5 · {nombre.toLocaleString("fr-FR")} avis
        </span>
      </span>
    </p>
  );
}

export function Prix({ grand }: { grand?: boolean }) {
  const { modele, plan } = useFiche();
  const { prix } = modele;
  const promo = plan.promoActive && prix.reference;
  return (
    <div className="chiffres">
      {prix.parUnite && prix.quantite ? (
        <>
          <p className="flex items-baseline gap-2">
            <span className={`titre ${grand ? "text-5xl" : "text-4xl"}`}>{euros(prix.parUnite)}</span>
            <span className="text-lg font-medium text-ink-muted">la paire</span>
          </p>
          <p className="mt-1 text-ink-muted">
            {euros(prix.actuel)} le lot de {prix.quantite}
          </p>
        </>
      ) : (
        <>
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className={`titre ${grand ? "text-5xl" : "text-4xl"}`}>{euros(prix.actuel)}</span>
            {promo && (
              <>
                <del className="text-lg text-ink-muted">
                  <span className="sr-only">au lieu de </span>
                  {euros(prix.reference!)}
                </del>
                {prix.remisePct ? <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-on-accent">−{prix.remisePct} %</span> : null}
              </>
            )}
          </p>
          {promo && prix.finPromo && <p className="mt-1 text-sm text-ink-muted">Prix valable jusqu’au {finPromoFr(prix.finPromo)}, heure de Paris.</p>}
        </>
      )}
    </div>
  );
}

export function LienDecathlon({ libelle = "Voir sur decathlon.fr", plein = true }: { libelle?: string; plein?: boolean }) {
  const { urlDecathlon } = useFiche();
  return (
    <a
      href={urlDecathlon}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonStyles({ variant: plein ? "solid" : "outline" })}
    >
      {libelle}
      <ExternalLink aria-hidden="true" className="size-4" />
      <span className="sr-only">(nouvel onglet)</span>
    </a>
  );
}

/** Galerie : photo principale et vignettes. */
export function Galerie({ compacte }: { compacte?: boolean }) {
  const { modele, produit } = useFiche();
  const [index, setIndex] = useState(0);
  const images = modele.images.slice(0, compacte ? 5 : 8);
  const courante = images[Math.min(index, images.length - 1)];
  const alt = (i: number) => `${produit.nom}, coloris ${modele.couleur.nom}, photo ${i + 1} sur ${images.length}`;
  if (!courante) return <div className="aspect-square rounded-[20px] bg-sunken" />;
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-photo">
        <Image src={courante} alt={alt(index)} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-contain p-4" />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Autres photos">
          {images.map((src, i) => (
            <li key={src} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                aria-label={`Afficher la photo ${i + 1}`}
                className="relative block size-16 overflow-hidden rounded-xl border-2 border-transparent bg-photo aria-pressed:border-accent"
              >
                <Image src={src} alt="" fill sizes="64px" className="object-contain p-1" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Coloris : le nom accompagne toujours l'échantillon. */
export function Coloris() {
  const { produit, modele, choisirModele } = useFiche();
  if (produit.modeles.length < 2) {
    return (
      <p className="flex items-center gap-2 text-sm">
        <span aria-hidden="true" className="size-4 rounded-full border border-line-strong" style={{ background: modele.couleur.hexa }} />
        Coloris : <strong className="font-semibold">{modele.couleur.nom}</strong>
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">Coloris : <span className="font-normal">{modele.couleur.nom}</span></p>
      <ChoiceGroup
        label="Coloris"
        variant="chips"
        value={modele.id}
        onChange={(value) => { if (value !== null) choisirModele(value); }}
        options={produit.modeles.map((m) => ({
          value: m.id,
          label: <><span aria-hidden="true" className="size-4 rounded-full border border-line-strong" style={{ background: m.couleur.hexa }} />{m.couleur.nom}{(m.enMagasinSeulement || !m.actif) && <span className="text-xs">· {m.finDeSerie ? "fin de série" : "en magasin"}</span>}</>,
        }))}
      />
    </div>
  );
}

export function PucesTaille({ libelle }: { libelle: string }) {
  const { modele, taille, choisirTaille, recommandation } = useFiche();
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold">{libelle}</p>
      <ChoiceGroup
        label={libelle}
        variant="chips"
        value={taille}
        allowEmpty
        onChange={choisirTaille}
        options={modele.tailles.map((t) => ({
          value: t.valeur,
          label: <>{t.valeur}{recommandation?.taille === t.valeur && <span className="sr-only"> (conseillée)</span>}{!t.enLigne && t.magasins === 0 && <span className="sr-only"> (indisponible)</span>}</>,
        }))}
      />
    </div>
  );
}
