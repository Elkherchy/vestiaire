"use client";

import { Button } from "@/components/ui/Button";
import { Settings2, X } from "lucide-react";
import { useRef } from "react";
import { PREFS_DEFAUT, preferences, type Preferences } from "@/lib/preferences";
import { Choix, Interrupteur } from "./Reglages";

/** Panneau « Confort de lecture » : niveau, lecture épurée, texte, police, espacement, mouvements, thème. */
export function Confort({ compact = false }: { compact?: boolean }) {
  const dialogue = useRef<HTMLDialogElement>(null);
  const p = preferences.useValeur();
  const regler = (partiel: Partial<Preferences>) => preferences.ecrire(partiel);

  return (
    <>
      <Button
        variant="neutral"
        className={compact ? "nexa-comfort" : undefined}
        aria-label={compact ? "Confort de lecture" : undefined}
        onClick={() => dialogue.current?.showModal()}
        aria-haspopup="dialog"
      >
        <Settings2 aria-hidden="true" className="size-4" />
        <span className={compact ? "nexa-comfort-label" : "hidden sm:inline"}>{compact ? "Lecture" : "Confort de lecture"}</span>
        {!compact && <span className="sm:hidden">Confort</span>}
        {compact && <span className="nexa-comfort-caret" aria-hidden="true" />}
      </Button>
      <dialog
        ref={dialogue}
        aria-labelledby="titre-confort"
        className="panneau p-0"
        onClick={(e) => {
          if (e.target === dialogue.current) dialogue.current?.close();
        }}
      >
        <div className="flex h-full min-h-0 flex-col">
          <div aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" />
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line px-6 py-4">
            <h2 id="titre-confort" className="titre text-xl">
              Confort de lecture
            </h2>
            <button
              type="button"
              onClick={() => dialogue.current?.close()}
              className="grid size-12 place-items-center rounded-xl text-ink-muted hover:bg-sunken hover:text-ink"
              aria-label="Fermer"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-6 py-6">
            <Choix
              label="Votre niveau"
              aide="Les fiches adaptent leur discours : mots expliqués pour débuter, détail technique déplié pour les experts."
              valeur={p.niveau}
              onChange={(niveau) => regler({ niveau })}
              options={[
                { id: "debutant", label: "Je débute" },
                { id: "pratiquant", label: "Je pratique" },
                { id: "expert", label: "Expert" },
              ]}
            />
            <Interrupteur
              titre="Lecture épurée"
              detail="Cinq informations essentielles sur une colonne, sans galerie ni animation."
              actif={p.epure}
              onChange={(epure) => regler({ epure })}
            />
            <Choix
              label="Taille du texte"
              valeur={p.texte}
              onChange={(texte) => regler({ texte })}
              taille="sm"
              options={[
                { id: "100", label: "100 %" },
                { id: "125", label: "125 %" },
                { id: "150", label: "150 %" },
                { id: "200", label: "200 %" },
              ]}
            />
            <Interrupteur
              titre="Police très lisible"
              detail="Atkinson Hyperlegible : lettres plus faciles à distinguer (I, l, 1 ; O, 0)."
              actif={p.police === "lisible"}
              onChange={(v) => regler({ police: v ? "lisible" : "normale" })}
            />
            <Interrupteur
              titre="Texte espacé"
              detail="Interlignage et espacement des lettres et des mots augmentés."
              actif={p.espacement === "large"}
              onChange={(v) => regler({ espacement: v ? "large" : "normal" })}
            />
            <Interrupteur
              titre="Réduire les mouvements"
              detail="Coupe les animations, en plus du réglage de votre système."
              actif={p.mouvement === "reduit"}
              onChange={(v) => regler({ mouvement: v ? "reduit" : "normal" })}
            />
            <Choix
              label="Thème"
              valeur={p.theme}
              onChange={(theme) => regler({ theme })}
              taille="sm"
              options={[
                { id: "sombre", label: "Sombre" },
                { id: "clair", label: "Clair" },
                { id: "systeme", label: "Système" },
              ]}
            />
          </div>
          <div className="shrink-0 border-t border-line px-6 py-4">
            <button
              type="button"
              onClick={() => regler(PREFS_DEFAUT)}
              className="text-sm font-medium text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Rétablir les réglages par défaut
            </button>
            <p className="mt-2 text-xs text-ink-muted">Réglages gardés sur cet appareil uniquement.</p>
          </div>
        </div>
      </dialog>
    </>
  );
}
