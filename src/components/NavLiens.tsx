"use client";

import { ChevronDown, Columns2, FlaskConical, Home, Layers3, Package, Zap } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Confort } from "./Confort";

const LIENS = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/#produits", label: "Produits", icon: Package },
  { href: "/comparer", label: "Comparer", icon: Columns2 },
  { href: "/jury", label: "Mode jury", icon: FlaskConical },
];

function courant(href: string, chemin: string | null) {
  if (chemin === null) return false;
  if (href === "/") return chemin === "/";
  if (href === "/#produits") return chemin.startsWith("/produit/");
  return chemin.startsWith(href);
}

/** Structure Nexa : logo, tube de navigation central, réglages et action à droite. */
export function Entete({ chemin }: { chemin: string | null }) {
  const [ouvert, setOuvert] = useState(false);
  const [survol, setSurvol] = useState<string | null>(null);
  const [defile, setDefile] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const declencheur = useRef<HTMLButtonElement>(null);
  const panneau = useId();

  useEffect(() => {
    const actualiser = () => setDefile(window.scrollY > 80);
    actualiser();
    window.addEventListener("scroll", actualiser, { passive: true });
    return () => window.removeEventListener("scroll", actualiser);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const fermer = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOuvert(false);
    };
    document.addEventListener("pointerdown", fermer);
    return () => document.removeEventListener("pointerdown", fermer);
  }, [ouvert]);

  return (
    <>
      <header className="nexa-header" data-home={chemin === "/"} data-scrolled={defile}>
        <div className="nexa-header-bar">
          <Link href="/" className="nexa-wordmark" aria-label="Vestiaire, accueil" onClick={() => setOuvert(false)}>vestiaire<span>.</span></Link>
          <nav
            ref={nav}
            aria-label="Navigation principale"
            className="nexa-tube"
            onPointerLeave={() => setSurvol(null)}
            onKeyDown={(e) => { if (e.key === "Escape") { setOuvert(false); declencheur.current?.focus(); } }}
          >
            {LIENS.map((l) => {
              const actif = courant(l.href, chemin);
              const eclaire = survol === null ? actif : survol === l.href;
              return l.href === "/#produits" ? (
                <div key={l.href} className="nexa-nav-group">
                  <button
                    ref={declencheur}
                    type="button"
                    className="nexa-nav-link"
                    aria-expanded={ouvert}
                    aria-controls={panneau}
                    data-lit={eclaire || ouvert}
                    onPointerEnter={() => setSurvol(l.href)}
                    onFocus={() => setSurvol(l.href)}
                    onBlur={() => setSurvol(null)}
                    onClick={() => setOuvert((v) => !v)}
                  >
                    Produits <ChevronDown aria-hidden="true" className="nexa-caret" />
                    <span className="nexa-lamp" aria-hidden="true" />
                  </button>
                  {ouvert && (
                    <div id={panneau} className="nexa-panel">
                      <p className="nexa-panel-label">Une fiche pour chaque décision</p>
                      <Link href="/#produits" onClick={() => setOuvert(false)} className="nexa-panel-link"><span className="el-tile"><Package aria-hidden="true" /></span><span><strong>Tout le catalogue</strong><small>Les produits et leurs fiches adaptées.</small></span></Link>
                      <Link href="/#fonctionnement" onClick={() => setOuvert(false)} className="nexa-panel-link"><span className="el-tile"><Zap aria-hidden="true" /></span><span><strong>De l’essentiel au détail</strong><small>Comprendre les trois formats de fiche.</small></span></Link>
                      <Link href="/comparer" onClick={() => setOuvert(false)} className="nexa-panel-link"><span className="el-tile"><Layers3 aria-hidden="true" /></span><span><strong>Voir la différence</strong><small>Deux produits, deux expériences.</small></span></Link>
                    </div>
                  )}
                </div>
              ) : (
                <Link key={l.href} href={l.href} className="nexa-nav-link" aria-current={actif ? "page" : undefined} data-lit={eclaire} onPointerEnter={() => setSurvol(l.href)} onFocus={() => setSurvol(l.href)} onBlur={() => setSurvol(null)} onClick={() => setOuvert(false)}>
                  {l.label}<span className="nexa-lamp" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>
          <div className="nexa-header-actions">
            <Confort compact />
            <Link href="/#produits" className="nexa-primary nexa-header-cta">Explorer les produits</Link>
          </div>
        </div>
      </header>
      <nav aria-label="Navigation mobile" className="nexa-dock">
        {LIENS.map((l) => {
          const Icone = l.icon;
          const actif = courant(l.href, chemin);
          return <Link key={l.href} href={l.href} aria-current={actif ? "page" : undefined} className="nexa-dock-link" data-lit={actif}><Icone aria-hidden="true" /><span>{l.label}</span><i aria-hidden="true" /></Link>;
        })}
      </nav>
    </>
  );
}

export function NavLiens() {
  return <Entete chemin={usePathname()} />;
}
