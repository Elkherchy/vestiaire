"use client";

import { Button } from "@/components/ui/Button";
import { FileUp, Sparkles } from "lucide-react";
import { useId, useRef, useState } from "react";
import { FicheProduit } from "@/components/fiche/FicheProduit";
import type { ConditionsSpot, GlossaireEntree, Plan, ProduitVestiaire } from "@/lib/types";

interface Resultat {
  produit: ProduitVestiaire;
  plan: Plan;
  spot: ConditionsSpot | null;
}

const NOM_FORME = { express: "Express", equilibre: "Équilibre", expert: "Expert" } as const;

/** Petites retouches de la fiche, pour voir le moteur réagir sans éditer le JSON à la main. */
const VARIATIONS: { id: string; libelle: string; appliquer: (f: Record<string, unknown>, valeur?: number) => void }[] = [
  {
    id: "prix",
    libelle: "Appliquer ce prix",
    appliquer: (f, valeur) => {
      for (const m of (f.models as { skus?: Record<string, unknown>[] }[]) ?? [])
        for (const s of m.skus ?? []) {
          s.price = valeur;
          delete s.previousPrice;
        }
    },
  },
  { id: "fonctionnalites", libelle: "Retirer les fonctionnalités", appliquer: (f) => void (f.functionalities = []) },
  { id: "eau", libelle: "En faire des chaussons néoprène", appliquer: (f) => void (f.natureLabel = "Chaussons néoprène") },
];

export function Jury(props: {
  exemples: { slug: string; nature: string }[];
  glossaire: GlossaireEntree[];
  spots: { id: string; nom: string; ville: string }[];
}) {
  const [texte, setTexte] = useState("");
  const [spot, setSpot] = useState("");
  const [prix, setPrix] = useState("");
  const [resultat, setResultat] = useState<Resultat | null>(null);
  const [erreur, setErreur] = useState<{ message: string; details: string[] } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const [version, setVersion] = useState(0);
  const fichier = useRef<HTMLInputElement>(null);
  const ids = { texte: useId(), spot: useId(), prix: useId(), aide: useId() };

  async function composer(source = texte) {
    if (!source.trim()) return setErreur({ message: "Collez d’abord une fiche, ou choisissez un exemple.", details: [] });
    setOccupe(true);
    setErreur(null);
    try {
      const res = await fetch(`/api/apercu${spot ? `?spot=${encodeURIComponent(spot)}` : ""}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: source,
      });
      const json = await res.json();
      if (!res.ok) {
        setResultat(null);
        setErreur({ message: json.erreur ?? "Erreur inattendue.", details: json.details ?? [] });
      } else {
        setResultat(json);
        setVersion((v) => v + 1);
      }
    } catch {
      setErreur({ message: "Le serveur ne répond pas.", details: [] });
    } finally {
      setOccupe(false);
    }
  }

  async function chargerExemple(slug: string) {
    const res = await fetch(`/api/produits/${slug}?brut=1`);
    if (!res.ok) return setErreur({ message: "Exemple introuvable.", details: [] });
    const t = JSON.stringify(await res.json(), null, 2);
    setTexte(t);
    void composer(t);
  }

  function varier(id: string) {
    let fiche: Record<string, unknown>;
    try {
      fiche = JSON.parse(texte);
    } catch {
      return setErreur({ message: "Le JSON actuel est illisible : corrigez-le avant de le retoucher.", details: [] });
    }
    const v = VARIATIONS.find((x) => x.id === id)!;
    const valeur = Number(prix.replace(",", "."));
    if (id === "prix" && !(valeur > 0)) return setErreur({ message: "Entrez un prix supérieur à 0.", details: [] });
    v.appliquer(fiche, valeur);
    const t = JSON.stringify(fiche, null, 2);
    setTexte(t);
    void composer(t);
  }

  return (
    <>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">Exemples :</span>
            {props.exemples.map((e) => (
              <Button key={e.slug} size="sm" variant="outline" onClick={() => chargerExemple(e.slug)}>
                {e.nature}
              </Button>
            ))}
            <Button size="sm" variant="ghost" onClick={() => fichier.current?.click()}>
              <FileUp aria-hidden="true" className="size-4" />
              Charger un fichier
            </Button>
            <input
              ref={fichier}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 2_000_000) return setErreur({ message: "Fichier trop lourd (2 Mo au plus).", details: [] });
                const t = await f.text();
                setTexte(t);
                void composer(t);
                e.target.value = "";
              }}
            />
          </div>
          <label htmlFor={ids.texte} className="text-sm font-semibold">
            Fiche JSON
          </label>
          <textarea
            id={ids.texte}
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            spellCheck={false}
            aria-describedby={ids.aide}
            placeholder='{ "supermodelId": "…", "webLabel": "…", "models": [ … ] }'
            className="h-80 w-full resize-y rounded-2xl border border-line-strong bg-card p-4 font-mono text-[13px] leading-relaxed"
          />
          <p id={ids.aide} className="text-sm text-ink-muted">
            Format des fichiers du dépôt du défi. Seuls supermodelId, webLabel et models sont obligatoires ; le reste est lu s’il est présent.
          </p>
        </div>

        <div className="flex flex-col gap-5 rounded-3xl border border-line bg-card p-5 sm:p-6">
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.spot} className="text-sm font-semibold">
              Contexte Écume (facultatif)
            </label>
            <select id={ids.spot} value={spot} onChange={(e) => setSpot(e.target.value)} className="min-h-11 rounded-xl border border-line-strong bg-canvas px-3">
              <option value="">Aucun spot</option>
              {props.spots.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom} ({s.ville})
                </option>
              ))}
            </select>
            {!props.spots.length && <p className="text-xs text-ink-muted">Écume ne répond pas : la page se compose sans contexte.</p>}
          </div>

          <Button onClick={() => composer()} loading={occupe} size="lg">
            <Sparkles aria-hidden="true" className="size-4" />
            {occupe ? "Composition…" : "Composer la page"}
          </Button>

          <fieldset className="flex flex-col gap-3 border-t border-line pt-5" disabled={!texte || occupe}>
            <legend className="mb-1 text-sm font-semibold">Retoucher la fiche</legend>
            <p className="mb-2 text-sm text-ink-muted">Le prix compte pour 35 points sur 100 : seul, il fait rarement changer la forme. Combinez les retouches.</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <label htmlFor={ids.prix} className="text-sm text-ink-muted">
                  Prix de toutes les tailles (€)
                </label>
                <input
                  id={ids.prix}
                  inputMode="decimal"
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  placeholder="ex. 49,99"
                  className="chiffres min-h-11 w-full rounded-xl border border-line-strong bg-canvas px-3"
                />
              </div>
              <Button variant="outline" onClick={() => varier("prix")} disabled={!texte || occupe}>
                {VARIATIONS[0].libelle}
              </Button>
            </div>
            {VARIATIONS.slice(1).map((v) => (
              <Button key={v.id} variant="ghost" className="justify-start" onClick={() => varier(v.id)} disabled={!texte || occupe}>
                {v.libelle}
              </Button>
            ))}
          </fieldset>

          <div aria-live="polite" className="border-t border-line pt-5">
            {erreur ? (
              <div role="alert" className="text-danger">
                <p className="font-semibold">{erreur.message}</p>
                {erreur.details.length > 0 && (
                  <ul className="mt-2 list-disc pl-5 text-sm">
                    {erreur.details.slice(0, 6).map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
              </div>
            ) : resultat ? (
              <div>
                <p className="text-sm text-ink-muted">Résultat</p>
                <p className="titre mt-1 text-2xl">
                  Page {resultat.produit.milieu ? "Conditions" : NOM_FORME[resultat.plan.forme]} ·{" "}
                  <span className="chiffres">{resultat.plan.score.total}/100</span>
                </p>
                <p className="mt-1 text-sm text-ink-muted">
                  {resultat.plan.modules.length} sections, {resultat.produit.anomalies.length} anomalie(s) relevée(s) dans la fiche.
                </p>
              </div>
            ) : (
              <p className="text-sm text-ink-muted">Le résultat s’affichera ici, puis la page composée en dessous.</p>
            )}
          </div>
        </div>
      </div>

      {resultat && (
        <section aria-label="Page composée" className="mt-12 border-t border-line">
          <p className="mx-auto max-w-7xl px-4 pt-4 text-sm font-semibold text-ink-muted sm:px-6">Aperçu non enregistré</p>
          <FicheProduit key={version} produit={resultat.produit} plan={resultat.plan} glossaire={props.glossaire} spot={resultat.spot} />
        </section>
      )}
    </>
  );
}
