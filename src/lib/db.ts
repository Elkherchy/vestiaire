import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017";
const nomBase = process.env.MONGODB_DB ?? "vestiaire";

const globale = globalThis as unknown as { __vestiaireMongo?: Promise<MongoClient> };

/** Une seule connexion par processus, réutilisée entre les rechargements à chaud. */
export function client(): Promise<MongoClient> {
  if (globale.__vestiaireMongo) return globale.__vestiaireMongo;
  const connexion = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 }).connect();
  globale.__vestiaireMongo = connexion;
  // Une panne passagère ne doit pas conserver une promesse rejetée jusqu'au redémarrage.
  void connexion.catch(() => {
    if (globale.__vestiaireMongo === connexion) globale.__vestiaireMongo = undefined;
  });
  return connexion;
}

export async function db(): Promise<Db> {
  return (await client()).db(nomBase);
}
