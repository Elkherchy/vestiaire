"use client";

import { useState } from "react";
import { useFiche } from "./etat";
import { Texte } from "./Texte";

/** Points de la vue éclatée, en pourcentage du dessin (640 × 400), reliés aux blocs de la fiche par leur titre. */
const POINTS = [
  { cle: "selle", nom: "Selle et tige", re: /position|selle/i, x: 40.3, y: 26 },
  { cle: "pilotage", nom: "Cintre et potence", re: /pilotage|cintre|potence/i, x: 75, y: 33 },
  { cle: "cadre", nom: "Cadre", re: /^(?!.*protection).*cadre/i, x: 56, y: 47 },
  { cle: "fourche", nom: "Fourche", re: /fourche/i, x: 71.5, y: 56 },
  { cle: "roues", nom: "Roues", re: /roue/i, x: 25, y: 46 },
  { cle: "transmission", nom: "Transmission", re: /transmission|vitesses/i, x: 46.9, y: 73.75 },
  { cle: "freins", nom: "Freins", re: /frein/i, x: 75, y: 71.25 },
  { cle: "pneus", nom: "Pneus", re: /pneu/i, x: 91.5, y: 71.25 },
];

export function VueEclatee() {
  const { produit, modele } = useFiche();
  const points = POINTS.map((p) => ({ ...p, bloc: produit.fonctionnalites.find((f) => p.re.test(f.titre)) })).filter((p) => p.bloc);
  const [choisi, setChoisi] = useState(points.find((p) => p.cle === "transmission")?.cle ?? points[0]?.cle);
  const courant = points.find((p) => p.cle === choisi);
  const cadre = modele.couleur.hexa;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div>
        <div className="relative aspect-[640/400] w-full rounded-[20px] border border-line bg-sunken">
          <Dessin couleur={cadre} />
          {points.map((p, i) => (
            <button
              key={p.cle}
              type="button"
              onClick={() => setChoisi(p.cle)}
              aria-pressed={p.cle === choisi}
              aria-label={p.nom}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className="chiffres absolute grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-canvas bg-ink text-sm font-bold text-canvas shadow-[var(--shadow-md)] transition-transform hover:scale-110 aria-pressed:scale-110 aria-pressed:bg-accent aria-pressed:text-on-accent"
            >
              {i + 1}
            </button>
          ))}
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Composants">
          {points.map((p, i) => (
            <li key={p.cle}>
              <button
                type="button"
                onClick={() => setChoisi(p.cle)}
                aria-pressed={p.cle === choisi}
                className="chiffres min-h-11 rounded-full border border-line px-3.5 text-sm font-medium text-ink-muted hover:text-ink aria-pressed:border-accent-ink aria-pressed:bg-sunken aria-pressed:text-ink"
              >
                {i + 1}. {p.nom}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div aria-live="polite" className="rounded-[20px] border border-line bg-card p-5 sm:p-6">
        {courant?.bloc && (
          <>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-ink">{courant.nom}</p>
            <h3 className="titre mt-1 text-xl">{courant.bloc.titre.charAt(0) + courant.bloc.titre.slice(1).toLowerCase()}</h3>
            <p className="mt-3 leading-relaxed">
              <Texte>{courant.bloc.texte}</Texte>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Dessin({ couleur }: { couleur: string }) {
  const pneu = "color-mix(in srgb, var(--el-fg) 88%, transparent)";
  const metal = "var(--el-fg-muted)";
  return (
    <svg viewBox="0 0 640 400" className="absolute inset-0 size-full" role="img" aria-label="Schéma du vélo, coloris du modèle">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Roues */}
        {[160, 480].map((x) => (
          <g key={x}>
            <circle cx={x} cy={285} r={104} style={{ stroke: pneu }} strokeWidth={13} />
            <circle cx={x} cy={285} r={91} style={{ stroke: metal }} strokeWidth={4} />
            {Array.from({ length: 14 }, (_, i) => {
              const a = (i / 14) * Math.PI * 2;
              return <line key={i} x1={x} y1={285} x2={x + Math.cos(a) * 89} y2={285 + Math.sin(a) * 89} style={{ stroke: metal }} strokeWidth={1.2} opacity={0.55} />;
            })}
            <circle cx={x} cy={285} r={22} style={{ stroke: metal }} strokeWidth={3} />
          </g>
        ))}
        {/* Cadre */}
        <g stroke={couleur} strokeWidth={11}>
          <path d="M160 285 L300 295" />
          <path d="M160 285 L270 150" />
          <path d="M300 295 L270 150" />
          <path d="M270 150 L430 140" />
          <path d="M300 295 L445 185" />
          <path d="M430 140 L445 185" />
        </g>
        {/* Fourche */}
        <path d="M445 185 Q 468 238 480 285" style={{ stroke: "color-mix(in srgb, var(--el-fg) 75%, transparent)" }} strokeWidth={9} />
        {/* Tige de selle, selle */}
        <path d="M270 150 L262 108" style={{ stroke: metal }} strokeWidth={7} />
        <path d="M226 104 Q 258 96 292 103" style={{ stroke: pneu }} strokeWidth={9} />
        {/* Potence, cintre */}
        <path d="M430 140 L466 130" style={{ stroke: metal }} strokeWidth={7} />
        <path d="M466 130 h 14 q 22 0 22 22 v 14 q 0 14 -14 14 h -6" style={{ stroke: pneu }} strokeWidth={7} />
        {/* Transmission */}
        <circle cx={300} cy={295} r={25} style={{ stroke: metal }} strokeWidth={4} />
        <path d="M300 295 L318 338" style={{ stroke: metal }} strokeWidth={7} />
        <path d="M308 340 h 22" style={{ stroke: pneu }} strokeWidth={6} />
        <path d="M160 285 L300 270 M160 300 L300 320" style={{ stroke: metal }} strokeWidth={2} />
        <path d="M160 285 l 6 36 l -12 6" style={{ stroke: metal }} strokeWidth={4} />
      </g>
    </svg>
  );
}
