import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const pilote = vi.hoisted(() => ({ connecter: vi.fn() }));
vi.mock("mongodb", () => ({
  MongoClient: class {
    connect() { return pilote.connecter(); }
  },
}));

import { client } from "./db";

const globale = globalThis as unknown as { __vestiaireMongo?: unknown };

beforeEach(() => { delete globale.__vestiaireMongo; pilote.connecter.mockReset(); });
afterEach(() => { delete globale.__vestiaireMongo; });

describe("connexion MongoDB de production", () => {
  it("partage une connexion entre les requêtes simultanées", async () => {
    const connexion = { db: vi.fn() };
    pilote.connecter.mockResolvedValue(connexion);
    const connexions = await Promise.all([client(), client(), client()]);
    expect(connexions).toEqual([connexion, connexion, connexion]);
    expect(pilote.connecter).toHaveBeenCalledTimes(1);
  });

  it("se reconnecte après une panne passagère sans redémarrer le serveur", async () => {
    const connexion = { db: vi.fn() };
    pilote.connecter.mockRejectedValueOnce(new Error("Indisponibilité temporaire")).mockResolvedValueOnce(connexion);
    await expect(client()).rejects.toThrow("Indisponibilité temporaire");
    await expect(client()).resolves.toBe(connexion);
    expect(pilote.connecter).toHaveBeenCalledTimes(2);
  });
});
