import { Check, Columns2, FileJson, Layers3, PackageOpen, ShieldCheck, SlidersHorizontal, Sparkles, Zap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { HeroSilk } from "@/components/HeroSilk";
import { EmptyState } from "@/components/ui/Card";
import { euros } from "@/lib/format";
import { composer } from "@/lib/plan";
import { listerProduits } from "@/lib/produits";
import { SEUIL_EXPERT, SEUIL_EXPRESS } from "@/lib/score";
import type { Forme, Plan, ProduitVestiaire } from "@/lib/types";

const NOM_FORME: Record<Forme, string> = { express: "Express", equilibre: "Équilibre", expert: "Expert" };
type Fiche = { produit: ProduitVestiaire; plan: Plan };

function modeleDe(produit: ProduitVestiaire) {
  return produit.modeles.find((m) => m.id === produit.modeleParDefaut) ?? produit.modeles[0];
}

export default function Catalogue() {
  return <div className="catalogue-page"><Suspense fallback={<ListeSquelette />}><Liste /></Suspense></div>;
}

async function Liste() {
  await connection();
  const maintenant = new Date();
  const liste = (await listerProduits()).map(({ produit }) => ({ produit, plan: composer(produit, { spot: null, maintenant }) }));
  const selection = [...liste].sort((a, b) => b.plan.score.total - a.plan.score.total);
  return (
    <>
      <Introduction liste={selection} />
      <div className="home-container">
        <div className="home-assurances" aria-label="L’expérience Vestiaire">
          <p><ShieldCheck aria-hidden="true" /><span>Les données Decathlon.<strong>À la source.</strong></span></p>
          <p><SlidersHorizontal aria-hidden="true" /><span>Votre niveau, votre lecture.<strong>À votre mesure.</strong></span></p>
          <p><Layers3 aria-hidden="true" /><span>Un même moteur.<strong>Des fiches différentes.</strong></span></p>
        </div>
        <section className="home-catalogue" aria-labelledby="titre-produits">
          <div id="produits" className="home-section-heading">
            <div><p className="home-eyebrow">Choisissez votre point de départ</p><h2 id="titre-produits">Petit achat.<br /><span>Grande décision.</span></h2></div>
            <p>Le prix, la technicité et votre pratique changent ce dont vous avez besoin. La fiche suit le mouvement.</p>
          </div>
          {liste.length ? (
            <ul className="home-products">{selection.map((fiche) => <li key={fiche.produit.slug}><CarteProduit {...fiche} /></li>)}</ul>
          ) : <EmptyState icon={<PackageOpen />} title="Le vestiaire se prépare"><p>Les produits seront bientôt disponibles. Revenez découvrir leurs fiches.</p></EmptyState>}
        </section>
        <Fonctionnement liste={liste} />
        <section className="home-lab" aria-labelledby="titre-lab">
          <div className="home-lab-copy"><p className="home-eyebrow"><FileJson aria-hidden="true" /> Le laboratoire Caméléon</p><h2 id="titre-lab">Changez une donnée.<br /><span>Voyez la différence.</span></h2><p>Un autre prix, une autre technicité, un autre contexte. Chargez une fiche et regardez la page s’adapter, en direct.</p><Link href="/jury" className="nexa-primary">Ouvrir le mode jury</Link></div>
          <div className="home-lab-visual" aria-hidden="true"><div className="lab-code"><div className="lab-code-bar"><span /><span /><span /><b>fiche-produit.json</b></div><pre><span>{'{'}</span>{'\n  '}<em>&quot;prix&quot;</em>{': '}<strong>49.99</strong>{',\n  '}<em>&quot;technicité&quot;</em>{': '}<strong>&quot;expert&quot;</strong>{',\n  '}<em>&quot;contexte&quot;</em>{': '}<strong>&quot;votre pratique&quot;</strong>{'\n'}<span>{'}'}</span></pre></div><div className="lab-output"><span className="lab-output-icon"><Sparkles /></span><span><strong>Une fiche qui se recompose.</strong><small>Les bonnes informations, au bon endroit.</small></span></div></div>
        </section>
      </div>
    </>
  );
}

function Introduction({ liste }: { liste: Fiche[] }) {
  const principale = liste[0];
  const secondaire = liste.length > 1 ? liste[liste.length - 1] : null;
  const modele = principale && modeleDe(principale.produit);
  const image = modele?.images[0];
  const autreImage = secondaire && modeleDe(secondaire.produit)?.images[0];
  return (
    <section className="home-hero" aria-labelledby="titre-accueil">
      <div className="home-hero-light" aria-hidden="true" />
      <HeroSilk />
      <div className="home-container home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-kicker"><span aria-hidden="true"><Layers3 /></span>Decathlon Digital · L’expérience Caméléon</p>
          <h1 id="titre-accueil">Le bon choix.<br /><span>En toute clarté.</span></h1>
          <p className="home-hero-description">L’essentiel pour les petits achats. Le détail pour les grandes décisions. Enfin, une fiche produit qui s’adapte.</p>
          <div className="home-hero-actions"><a href="#produits" className="nexa-primary">Explorer les produits</a><Link href="/comparer" className="nexa-secondary"><Columns2 aria-hidden="true" />Voir la différence</Link></div>
          <p className="home-hero-footnote"><Check aria-hidden="true" />Votre niveau. Votre rythme. Votre façon de lire.</p>
        </div>
        {principale && (
          <div className="home-stage">
            <div className="stage-orbit stage-orbit-one" aria-hidden="true" /><div className="stage-orbit stage-orbit-two" aria-hidden="true" />
            <div className="stage-caption"><span />La description prend la bonne forme</div>
            <Link href={`/produit/${principale.produit.slug}`} className="stage-product">
              <div className="stage-product-top"><span>vestiaire.</span><span><Layers3 aria-hidden="true" />Page {NOM_FORME[principale.plan.forme]}</span></div>
              <div className="stage-product-image">{image && <Image src={image} alt={principale.produit.nom} fill priority sizes="(min-width: 1024px) 480px, (min-width: 640px) 560px, 90vw" className="object-contain p-5" />}</div>
              <div className="stage-product-info"><div><p>{principale.produit.marque}</p><h2>{principale.produit.nature}</h2></div><span className="chiffres">{modele && euros(modele.prix.actuel)}</span></div>
              <div className="stage-product-bottom"><span><ShieldCheck aria-hidden="true" />Les détails pour choisir sereinement</span><span>Découvrir la fiche</span></div>
            </Link>
            <div className="stage-score"><span className="stage-score-symbol"><Sparkles aria-hidden="true" /></span><div><strong className="chiffres">{principale.plan.score.total}<small>/100</small></strong><p>Score d’engagement</p></div></div>
            {secondaire && <Link href={`/produit/${secondaire.produit.slug}`} className="stage-express"><span className="stage-express-image">{autreImage && <Image src={autreImage} alt="" fill sizes="72px" className="object-contain p-1" />}</span><span><small><Zap aria-hidden="true" />Page {NOM_FORME[secondaire.plan.forme]}</small><strong>{secondaire.produit.nature}</strong><span>Juste l’essentiel.</span></span></Link>}
          </div>
        )}
      </div>
      <div className="home-hero-baseline home-container"><span>Description produit intelligente</span><span>Conçu pour choisir, pensé pour vous.</span><span>Nuit de l’Info 2026</span></div>
    </section>
  );
}

function CarteProduit({ produit, plan }: Fiche) {
  const modele = modeleDe(produit);
  const image = modele?.images[0];
  const prix = modele?.prix;
  const express = plan.forme === "express";
  return (
    <Link href={`/produit/${produit.slug}`} className={`discovery-card ${express ? "discovery-card-express" : "discovery-card-expert"}`}>
      <div className="discovery-card-head"><span className="discovery-mode">{express ? <Zap aria-hidden="true" /> : <Layers3 aria-hidden="true" />}{produit.milieu ? "Conditions" : NOM_FORME[plan.forme]}</span><span className="chiffres">{plan.score.total}/100</span></div>
      <div className="discovery-card-visual"><span className="discovery-backword" aria-hidden="true">{express ? "Essentiel." : "Expert."}</span>{image && <Image src={image} alt="" fill sizes="(min-width: 768px) 600px, 100vw" className="object-contain" />}</div>
      <div className="discovery-card-content"><p className="discovery-brand">{produit.marque}</p><h3>{produit.nom}</h3><p className="discovery-description">{express ? "La bonne taille, les bénéfices, le bon prix. Tout ce qu’il faut pour passer à l’action." : "Géométrie, composants, garanties : les réponses qui font la différence avant de vous lancer."}</p><div className="discovery-card-bottom"><span className="discovery-price chiffres">{prix && euros(prix.parUnite ?? prix.actuel)}{prix?.parUnite && <small>la paire · lot de {prix.quantite}</small>}</span><span className="discovery-open">Découvrir la fiche</span></div></div>
    </Link>
  );
}

function Fonctionnement({ liste }: { liste: Fiche[] }) {
  return (
    <section className="home-how" aria-labelledby="titre-fonctionnement">
      <div id="fonctionnement" className="home-section-heading"><div><p className="home-eyebrow">Le bon niveau de détail</p><h2 id="titre-fonctionnement">Chaque décision<br /><span>a son format.</span></h2></div><p>Le moteur lit cinq signaux dans la fiche : prix, richesse technique, niveau de pratique, sécurité et durée de vie.</p></div>
      <div className="home-score-scale"><div aria-hidden="true" className="home-score-line"><span style={{width:`${SEUIL_EXPRESS}%`}} /><span style={{width:`${SEUIL_EXPERT-SEUIL_EXPRESS}%`}} /><span /></div><div className="home-format-grid"><article><span className="home-format-label"><Zap aria-hidden="true" />Express</span><p className="chiffres">Moins de {SEUIL_EXPRESS}/100</p><h3>Aller à l’essentiel.</h3><p>Prix, taille, bénéfices. Une page courte pour une décision simple.</p></article><article><span className="home-format-label"><SlidersHorizontal aria-hidden="true" />Équilibre</span><p className="chiffres">De {SEUIL_EXPRESS} à {SEUIL_EXPERT}/100</p><h3>Creuser à son rythme.</h3><p>Les bénéfices d’abord, puis les conseils de taille et d’usage.</p></article><article><span className="home-format-label"><Layers3 aria-hidden="true" />Expert</span><p className="chiffres">Plus de {SEUIL_EXPERT}/100</p><h3>Ne rien laisser au hasard.</h3><p>Les caractéristiques, les composants et les garanties pour se décider.</p></article></div></div>
      <div className="home-how-footer"><p>{liste.length} produits dans le catalogue. Des fiches composées à partir de leurs données.</p><Link href="/comparer" className="home-text-link">Comparer les expériences</Link></div>
    </section>
  );
}

function ListeSquelette() {
  return <div aria-busy="true" aria-label="Chargement du catalogue"><div className="home-hero home-hero-loading"><div className="home-container"><div className="h-5 w-64 animate-pulse rounded-full bg-sunken" /><div className="mt-10 h-52 w-4/5 animate-pulse rounded-2xl bg-sunken" /></div></div></div>;
}
