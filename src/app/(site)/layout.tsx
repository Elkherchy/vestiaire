import Link from "next/link";
import { Suspense } from "react";
import { Entete, NavLiens } from "@/components/NavLiens";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#contenu" className="evitement rounded-lg bg-accent px-4 py-2 font-semibold text-on-accent">Aller au contenu</a>
      <Suspense fallback={<Entete chemin={null} />}><NavLiens /></Suspense>
      <main id="contenu" tabIndex={-1} className="site-main outline-none">{children}</main>
      <footer className="site-footer">
        <div className="home-container">
          <div className="nexa-footer-grid">
            <div className="nexa-footer-brand"><Link href="/" className="nexa-wordmark" aria-label="Vestiaire, accueil">vestiaire<span>.</span></Link><p>Le bon niveau d’information.<br />Pour chaque décision sportive.</p></div>
            <div><p className="nexa-footer-label">Explorer</p><ul><li><Link href="/#produits">Les produits</Link></li><li><Link href="/comparer">Comparer les expériences</Link></li><li><Link href="/#fonctionnement">Le moteur Caméléon</Link></li></ul></div>
            <div><p className="nexa-footer-label">Le projet</p><ul><li><Link href="/jury">Le laboratoire · Mode jury</Link></li><li>
              {/* Réponse JSON : navigation classique voulue. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/api/produits">Les données du catalogue</a>
            </li></ul><p className="nexa-footer-note">Défi Decathlon Digital.<br />Nuit de l’Info 2026.</p></div>
          </div>
          <div className="nexa-footer-bottom"><p>Projet étudiant · L’achat s’effectue sur decathlon.fr.</p><p>Fiches Decathlon · Conditions des spots par Écume.</p><a href="#contenu">Haut de page</a></div>
        </div>
      </footer>
    </>
  );
}
