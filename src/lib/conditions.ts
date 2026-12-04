/**
 * Contexte venu d'Écume (sujet national) : conditions du jour d'un spot.
 * Lu par l'API publique d'Écume ; si Écume ne répond pas, la fiche fonctionne sans contexte.
 */
import type { ConditionsSpot } from "./types";

const ECUME = process.env.ECUME_URL ?? "http://localhost:3000";

interface EcumeConditions {
  seaTemperature?: number | null;
  airTemperature?: number | null;
  windSpeed?: number | null;
  rain72h?: number | null;
  uvMax?: number | null;
  waveHeight?: number | null;
}

export function ecumeUrl(chemin = ""): string {
  return `${process.env.ECUME_PUBLIC_URL ?? ECUME}${chemin}`;
}

export async function conditionsDuSpot(id: string): Promise<ConditionsSpot | null> {
  if (!/^[a-z0-9-]{2,80}$/.test(id)) return null;
  try {
    const res = await fetch(`${ECUME}/api/conditions?spot=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!res.ok) return null;
    const d = (await res.json()) as { spot?: { id: string; name: string; city: string }; conditions?: EcumeConditions | null };
    if (!d.spot) return null;
    const c = d.conditions ?? {};
    return {
      id: d.spot.id,
      nom: d.spot.name,
      ville: d.spot.city,
      eauC: c.seaTemperature ?? null,
      airC: c.airTemperature ?? null,
      ventKmh: c.windSpeed ?? null,
      pluie72hMm: c.rain72h ?? null,
      uvMax: c.uvMax ?? null,
      vagueM: c.waveHeight ?? null,
    };
  } catch {
    return null;
  }
}

export async function spotsEcume(): Promise<{ id: string; nom: string; ville: string; eauC: number | null }[]> {
  try {
    const res = await fetch(`${ECUME}/api/spots`, { signal: AbortSignal.timeout(2500), cache: "no-store" });
    if (!res.ok) return [];
    const d = (await res.json()) as { id: string; name: string; city: string; conditions?: { seaTemperature?: number | null } | null }[];
    return d.map((s) => ({ id: s.id, nom: s.name, ville: s.city, eauC: s.conditions?.seaTemperature ?? null }));
  } catch {
    return [];
  }
}

export { epaisseurConseillee } from "./combinaison";
