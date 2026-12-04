"use client";

/**
 * Petit magasin mémorisé dans localStorage, lu avec useSyncExternalStore
 * (pas d'écart d'hydratation : le serveur rend les valeurs par défaut).
 */
import { useSyncExternalStore } from "react";

export function creerMagasin<T extends object>(cle: string, defaut: T, apresEcriture?: (v: T) => void) {
  let cache: T | null = null;
  const ecouteurs = new Set<() => void>();

  const lire = (): T => {
    if (cache) return cache;
    try {
      cache = { ...defaut, ...(JSON.parse(localStorage.getItem(cle) ?? "{}") as Partial<T>) };
    } catch {
      cache = defaut;
    }
    return cache;
  };

  const abonner = (fn: () => void) => {
    ecouteurs.add(fn);
    const surStockage = (e: StorageEvent) => {
      if (e.key !== cle) return;
      cache = null;
      apresEcriture?.(lire());
      fn();
    };
    window.addEventListener("storage", surStockage);
    return () => {
      ecouteurs.delete(fn);
      window.removeEventListener("storage", surStockage);
    };
  };

  const ecrire = (partiel: Partial<T>) => {
    cache = { ...lire(), ...partiel };
    try {
      localStorage.setItem(cle, JSON.stringify(cache));
    } catch {
      /* stockage plein ou désactivé : le réglage vaut pour la page */
    }
    apresEcriture?.(cache);
    ecouteurs.forEach((f) => f());
  };

  // Déclarée hors du hook : une fonction fléchée écrite dans le hook était sortie de la fermeture
  // par le React Compiler (`_temp` au niveau du module, `defaut` introuvable).
  const lireServeur = (): T => defaut;
  const useValeur = (): T => useSyncExternalStore(abonner, lire, lireServeur);

  return { useValeur, ecrire, lire };
}
