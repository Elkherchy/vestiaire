"use client";

import { Pause, Play, Square, Volume2 } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

const abonner = () => () => {};
const disponible = () => typeof window !== "undefined" && "speechSynthesis" in window;

type Etat = "arret" | "lecture" | "pause";

/** Lecture du résumé par la synthèse vocale du navigateur, avec pause et vitesse. */
export function Ecouter({ script }: { script: string }) {
  const possible = useSyncExternalStore(abonner, disponible, () => false);
  const [etat, setEtat] = useState<Etat>("arret");
  const [vitesse, setVitesse] = useState(1);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  if (!possible) return null;

  const lire = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const phrase = new SpeechSynthesisUtterance(script);
    phrase.lang = "fr-FR";
    phrase.rate = vitesse;
    const voix = synth.getVoices().find((v) => v.lang.startsWith("fr"));
    if (voix) phrase.voice = voix;
    phrase.onend = () => setEtat("arret");
    phrase.onerror = () => setEtat("arret");
    synth.speak(phrase);
    setEtat("lecture");
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Écouter la fiche">
      {etat === "arret" ? (
        <button type="button" onClick={lire} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-sunken">
          <Volume2 aria-hidden="true" className="size-4" /> Écouter le résumé
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              if (etat === "lecture") {
                window.speechSynthesis.pause();
                setEtat("pause");
              } else {
                window.speechSynthesis.resume();
                setEtat("lecture");
              }
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-sunken"
          >
            {etat === "lecture" ? <Pause aria-hidden="true" className="size-4" /> : <Play aria-hidden="true" className="size-4" />}
            {etat === "lecture" ? "Pause" : "Reprendre"}
          </button>
          <button
            type="button"
            onClick={() => {
              window.speechSynthesis.cancel();
              setEtat("arret");
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-sm font-semibold hover:bg-sunken"
          >
            <Square aria-hidden="true" className="size-4" /> Arrêter
          </button>
        </>
      )}
      <label className="inline-flex items-center gap-2 text-sm text-ink-muted">
        Vitesse
        <select
          value={vitesse}
          onChange={(e) => setVitesse(Number(e.target.value))}
          className="min-h-11 rounded-full border border-line bg-card px-3 text-ink"
        >
          <option value={0.8}>lente</option>
          <option value={1}>normale</option>
          <option value={1.25}>rapide</option>
        </select>
      </label>
    </div>
  );
}
