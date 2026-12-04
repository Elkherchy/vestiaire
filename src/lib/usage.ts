/**
 * Pression conseillée dans la plage publiée par la fiche.
 * Estimation : plus de charge → plus de pression ; terrain meuble → moins. Toujours bornée à la plage.
 */
export type Terrain = "route" | "gravier" | "boue";

export function pressionConseillee(opts: { min: number; max: number; chargeKg: number; chargeMaxKg?: number; terrain: Terrain }): number {
  const plafond = opts.chargeMaxKg ?? 110;
  const part = Math.max(0, Math.min(1, (opts.chargeKg - 55) / (plafond - 55)));
  const ajustement = opts.terrain === "route" ? 0.2 : opts.terrain === "boue" ? -0.3 : 0;
  const p = opts.min + (opts.max - opts.min) * part + ajustement;
  return Math.round(Math.max(opts.min, Math.min(opts.max, p)) * 10) / 10;
}
