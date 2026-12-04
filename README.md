# Vestiaire — fiches produit Caméléon

Défi **« La Description Produit Caméléon (Smart description) »** de Decathlon Digital, Nuit de l’Info 2026.

Une fiche produit qui change de forme selon l’article qu’elle décrit. Une paire de chaussettes et un vélo gravel n’engagent pas l’acheteur de la même façon : ils n’ont donc pas la même page. Le moteur lit une fiche Decathlon au format JSON, calcule un **score d’engagement** sur 100, puis compose la page qui convient.

| Lien | |
| --- | --- |
| Application en ligne | [vestiaire.siraj-ai.com](https://vestiaire.siraj-ai.com) |
| Intégrée au sujet national (Écume) | [ecume.siraj-ai.com/vestiaire](https://ecume.siraj-ai.com/vestiaire) — code d’Écume : [Elkherchy/exposurf](https://github.com/Elkherchy/exposurf) |
| Fiche du défi | [nuitdelinfo.com](https://www.nuitdelinfo.com/defis/01a1d3ab-7a58-7620-8e3b-b460b643ae18) |
| Données fournies par Decathlon | [Weamix/nuit_info_2026_decathlon_smart_description](https://github.com/Weamix/nuit_info_2026_decathlon_smart_description) |
| Étude complète du défi | [exposurf › defis/decathlon](https://github.com/Elkherchy/exposurf/tree/main/defis/decathlon) |

## En bref

| Score | Page | Exemple du défi | Ce que la page montre |
| --- | --- | --- | --- |
| moins de 35 | **Express** | Chaussettes RS 100 (11/100) | prix à la paire, pointure → taille, lots, trois bénéfices, achat |
| 35 à 65 | **Équilibre** | (aucun produit fourni dans ce cas) | bénéfices d’abord, puis taille et usage |
| plus de 65 | **Expert** | Vélo gravel GRVL AF (92/100) | géométrie par taille, vue éclatée, charge et pression, stock par taille, garanties, Seconde Vie |
| article d’eau | **Conditions** | combinaison, chaussons néoprène… | conditions du spot en tête (eau, vent, vagues) et conseils tirés de la fiche |

Le score combine cinq signaux lus dans la fiche : prix (35 points), richesse technique (20), niveau de pratique (15), sécurité (15) et durée de vie (15). **Aucun identifiant de produit n’apparaît dans le moteur** : une autre fiche du catalogue donne une autre page, et chaque page explique « Pourquoi cette page ? ».

## Lancer le projet

### Prérequis

- **Node.js 22** (`node -v` doit afficher `v22.x`).
- **MongoDB 7** en local, ou une base **MongoDB Atlas**.
  - macOS : `brew tap mongodb/brew && brew install mongodb-community@7.0 && brew services start mongodb-community@7.0`
  - Docker : `docker run -d --name mongo -p 27017:27017 mongo:7`
- Facultatif : **Écume** (le sujet national) lancé sur le port 3000, pour afficher les conditions des spots. Sans Écume, les fiches s’affichent sans ce contexte.

### Installation pas à pas

```bash
git clone https://github.com/Elkherchy/vestiaire.git
cd vestiaire
npm install
cp .env.example .env.local     # puis ajuster si besoin (voir le tableau ci-dessous)
npm run import                 # charge data/*.json dans MongoDB et affiche le rapport d'anomalies
npm run dev                    # http://localhost:3001
```

Ouvrir ensuite [http://localhost:3001](http://localhost:3001) : le catalogue affiche l’échelle d’engagement. Les fiches du défi sont sur `/produit/<slug>`, la comparaison sur `/comparer` et le mode jury sur `/jury`.

### Variables d’environnement

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017` | Connexion MongoDB (locale ou Atlas). Sensible en production. |
| `MONGODB_DB` | `vestiaire` | Nom de la base. |
| `ECUME_URL` | `http://localhost:3000` | API d’Écume lue par le serveur pour les conditions des spots. |
| `ECUME_PUBLIC_URL` | `http://localhost:3000` | Adresse d’Écume vue par le navigateur, pour les liens « voir le spot ». |

### Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement sur le port 3001 |
| `npm run import` | Valide, normalise et importe les fiches de `data/` ; relançable (remplace les documents existants) |
| `npm run build` puis `npm start` | Build et serveur de production (port 3001) |
| `npm test` | Tests Vitest |
| `npm run typecheck` / `npm run lint` | TypeScript strict / ESLint |

### Avec Docker

```bash
docker build -t vestiaire .
docker run -p 3000:3000 -e MONGODB_URI=mongodb://host.docker.internal:27017 -e MONGODB_DB=vestiaire vestiaire
```

L’image utilise la sortie `standalone` de Next.js et vérifie sa santé sur `GET /api/health`. L’import des données se lance depuis une machine qui a accès à la base : `npm run import`.

### En cas de problème

- **Page vide ou « aucun produit »** : l’import n’a pas été lancé, ou `MONGODB_URI` pointe vers une autre base. Relancer `npm run import`.
- **`/api/health` en erreur** : MongoDB n’est pas joignable. Vérifier que le service tourne (`brew services list` ou `docker ps`).
- **Pas de conditions de spot** : Écume ne répond pas à `ECUME_URL`. C’est prévu : la fiche reste utilisable sans contexte.
- **Port 3001 occupé** : `npm run dev -- -p 3002`.

## Comment ça marche

```
data/*.json ──► decathlon.ts ──► normaliser.ts ──► extraire.ts ──► score.ts ──► plan.ts ──► composants fiche/
 (fiche brute)   (schéma zod)    (produit lisible   (tailles, géométrie,  (5 signaux,   (modules retenus
                                  + anomalies)       pression, garanties)  score /100)    et leur ordre)
                                                                             ▲
                                         conditions.ts (API d'Écume) ────────┘ contexte du spot
```

1. **Validation** : `decathlon.ts` décrit le format JSON de Decathlon avec zod. Une fiche mal formée est refusée avec un message clair.
2. **Normalisation** : `normaliser.ts` transforme la fiche brute en produit lisible. Il retire le bruit (« non concerné », description recopiée de `designedFor`) et relève chaque donnée douteuse comme une **anomalie**, avec la règle d’affichage appliquée.
3. **Extraction** : `extraire.ts` lit les textes de la fiche pour en tirer des données utilisables : plages de taille, géométrie du cadre, pression des pneus, garanties.
4. **Score** : `score.ts` calcule les cinq signaux. La page les montre dans « Pourquoi cette page ? ».
5. **Composition** : `plan.ts` est un registre de modules. Chaque module déclare quand il s’applique et à quel rang il apparaît dans chaque forme (Express, Équilibre, Expert, Conditions). Ajouter un module ne touche ni au score ni aux autres modules.
6. **Contexte** : pour un article d’eau, `conditions.ts` lit la température de l’eau, le vent et les vagues du spot choisi dans Écume, et `combinaison.ts` en déduit l’épaisseur de combinaison conseillée.

## Choix techniques

| Choix | Pourquoi |
| --- | --- |
| **Un score et un registre de modules, pas un gabarit par produit** | Le défi demande une page qui s’adapte à *n’importe quel* article. Coder « si chaussettes alors… » ne marcherait que pour les deux fiches fournies. Avec un score lu dans les données et des modules qui déclarent leurs conditions, toute fiche du catalogue reçoit une page cohérente, et le mode jury permet de le vérifier avec ses propres fiches. |
| **Next.js 16 (App Router, Cache Components, React Compiler)** | La page est composée côté serveur : premier affichage rapide, peu de JavaScript envoyé, et API dans la même application. C’est aussi la pile d’Écume, ce qui simplifie l’intégration. |
| **MongoDB** | Les fiches Decathlon sont des documents JSON imbriqués : les stocker tels quels, normalisés à côté, est naturel. Une seule connexion par processus, rétablie après une panne passagère (testé). |
| **zod pour le format Decathlon** | Les données d’un catalogue réel sont imparfaites. Valider à l’entrée donne des erreurs lisibles au lieu de pages cassées. |
| **Anomalies au lieu de corrections silencieuses** | Une donnée douteuse est signalée avec la règle appliquée : caractéristiques « non concerné », description qui répète « conçu pour », poids différents selon les champs, trois prix concurrents, taille sans plage, modèles inactifs. On sait ce que la page a décidé et pourquoi. |
| **HeroUI v3 (React Aria)** | Composants accessibles de base : clavier, rôles ARIA, focus. On part d’un socle sûr plutôt que de tout refaire. |
| **Préférences dans le navigateur** (`localStorage` lu par `useSyncExternalStore`) | Le confort de lecture et les mesures du sportif se règlent sans compte ni traceur. Le serveur rend les valeurs par défaut, donc aucun écart d’hydratation. |
| **Lecture à voix haute par le navigateur** (Web Speech API) | Aucun service externe, rien n’est envoyé hors de l’appareil. |
| **Contexte d’Écume facultatif** | Vestiaire répond à la question qui manquait à Écume (« avec quoi j’y vais ? ») sans en dépendre : si l’API ne répond pas, la fiche s’affiche sans conditions. |
| **Mode jury** (`/jury`, `POST /api/apercu`) | Le jury peut coller une autre fiche JSON et voir la page se recomposer, sans rien écrire en base. C’est la preuve que le moteur n’est pas fait pour deux produits. |
| **Vercel et Docker** | Vercel pour la démo en ligne (fonctions Node 22, MongoDB Atlas). Le `Dockerfile` garde une image autonome avec contrôle de santé pour tout autre hébergement. |

## Réalisation

Le défi propose quatre niveaux. État au 4 décembre 2026 :

| Niveau | État | Ce qui est livré |
| --- | --- | --- |
| 1. Géométrie variable (obligatoire) | **Fait** | Score d’engagement, formes Express, Équilibre, Expert et Conditions, explication « Pourquoi cette page ? » |
| 2. Écosystème sportif | **Fait** | Taille calculée, géométrie de la taille, vue éclatée des composants, charge et pression, stock par taille, garanties et Seconde Vie, conditions du spot via Écume |
| 3. Accessibilité augmentée (bonus) | **Fait** | Panneau Confort de lecture, glossaire de 28 termes, lecture épurée, lecture à voix haute (détails ci-dessous) |
| 4. IA contextuelle (bonus) | **Non fait** | Les textes réécrits par niveau de pratique sont étudiés dans l’étude du défi, mais pas implémentés |

Limites connues :

- Seules les deux fiches fournies par Decathlon sont importées. La forme **Équilibre** n’a pas d’exemple réel, et la forme **Conditions** se teste avec le mode jury, faute de fiche Olaian importée.
- Le stock et les délais affichés sont ceux des fiches, figés à leur date de chargement (16 novembre 2026).
- Aucun audit d’accessibilité complet (lecteur d’écran sur tout le parcours) n’a été mené : les réglages existent, la conformité n’est pas revendiquée.

## Pages et API

| Adresse | Rôle |
| --- | --- |
| `/` | catalogue et échelle d’engagement |
| `/produit/[slug]` | la fiche composée ; `?spot=hossegor-la-graviere` ajoute les conditions du spot |
| `/comparer` | les fiches côte à côte, dans des écrans de téléphone |
| `/jury` | coller ou charger n’importe quelle fiche JSON, la retoucher, voir la page se recomposer |
| `/integre/[slug]` | fiche sans en-tête ni pied, pour les aperçus et l’intégration |
| `GET /api/produits`, `GET /api/produits/[slug]` | liste et détail (fiche normalisée et plan de page) ; `?brut=1` renvoie la fiche d’origine |
| `POST /api/apercu` | compose une fiche envoyée, sans rien enregistrer |
| `GET /api/health` | état de MongoDB et présence des produits |

## Accessibilité et confort

Le panneau **Confort de lecture** se règle une fois et vaut pour tout le site :

- niveau de pratique, débutant ou expert : en débutant, les mots techniques deviennent cliquables et ouvrent leur définition (glossaire de 28 termes) ;
- lecture épurée en cinq informations ;
- taille du texte jusqu’à 200 %, police Atkinson Hyperlegible, espacement élargi ;
- réduction des animations ;
- thème sombre (par défaut), clair ou système.

La fiche se lit aussi à voix haute (synthèse vocale du navigateur), avec pause et choix de la vitesse. Le panneau Produits de l’en-tête est utilisable au clavier ; sous 900 px, la navigation devient un dock flottant.

Direction visuelle : fond `#04060C`, surfaces `#0A0E1C` et `#0E1428`, bleu `#0062FF`, lumières `#4D8DFF`, texte `#F3F5FB`, police Sharp Jazeera hébergée dans `public/fonts/sharp-jazeera/`. `src/app/globals.css` définit les rôles sémantiques ; `src/app/experience.css` la navigation, l’accueil, les effets et le pied de page. Les photos et les échantillons gardent les couleurs réelles des produits.

## Déploiement

Production : [vestiaire.siraj-ai.com](https://vestiaire.siraj-ai.com), sur Vercel (`vercel.json` impose le preset Next.js). Application Next.js complète sous Node.js 22, avec fonctions serveur et MongoDB Atlas. Les produits, le plan des fiches et les API sont lus ou calculés à la requête ; les réponses du catalogue portent `Cache-Control: no-store`. Aucun export statique.

Variables à configurer dans Vercel : `MONGODB_URI` (sensible), `MONGODB_DB=vestiaire`, `ECUME_URL=https://ecume.siraj-ai.com`, `ECUME_PUBLIC_URL=https://ecume.siraj-ai.com`. Les fichiers `.env*` ne sont jamais envoyés. L’import initial se lance explicitement avec `npm run import`. Le mode `standalone` est désactivé automatiquement sur Vercel et utilisé par le `Dockerfile`.

## Structure

```
data/                    fiches Decathlon du défi + glossaire
scripts/importer.ts      validation, normalisation, import MongoDB, rapport d'anomalies
src/app/
  (site)/                catalogue, fiche produit, comparer, jury
  (nu)/integre/          fiche sans en-tête ni pied (aperçus, intégration)
  api/                   produits, apercu, health
src/lib/
  decathlon.ts           schéma zod du format Decathlon
  normaliser.ts          fiche brute → produit lisible, avec les anomalies relevées
  extraire.ts            lecture des textes : plages de taille, géométrie, pression, garanties…
  score.ts               les cinq signaux et le score
  plan.ts                registre des modules et composition de la page
  tailles.ts usage.ts combinaison.ts   calculs de taille, de pression et d'épaisseur de combinaison
  conditions.ts          lecture de l'API d'Écume
  db.ts                  connexion MongoDB partagée et reconnexion
  stockage.ts preferences.ts           préférences et mesures gardées sur l'appareil
src/components/fiche/    modules de la page, héros, vue éclatée, lecture épurée, écoute
src/components/ui/       boutons, cartes, groupes de choix
```

## Vérifications

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Les 15 tests portent sur les données réelles : géométrie du vélo, pointures, prix à la paire, forme de page, date de fin de promotion, bascule « Conditions » d’un article d’eau, calculs de taille et de combinaison, partage de la connexion MongoDB et reconnexion après une panne passagère.
