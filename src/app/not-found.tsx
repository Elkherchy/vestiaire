import Link from "next/link";

export default function Introuvable() {
  return (
    <main id="contenu" className="mx-auto flex min-h-[70dvh] max-w-xl flex-col justify-center gap-4 px-6">
      <p className="text-sm font-semibold uppercase tracking-[0.14em] text-ink-muted">Erreur 404</p>
      <h1 className="titre text-4xl">Cette fiche n’est pas dans le vestiaire.</h1>
      <p className="text-ink-muted">Le produit a peut-être été retiré lors du dernier import.</p>
      <Link href="/" className="self-start rounded-full bg-accent px-6 py-3 font-semibold text-on-accent">
        Voir les produits
      </Link>
    </main>
  );
}
