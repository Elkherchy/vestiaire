# Vestiaire : fiches produit Caméléon

Défi « La Description Produit Caméléon (Smart description) » de Decathlon Digital, Nuit de l’Info 2026.

Une fiche produit qui change de forme selon l’article qu’elle décrit. Le moteur lit une fiche Decathlon au format JSON, calcule un **score d’engagement** sur 100, puis compose la page :

| Score       | Page          | Exemple du défi                     | Ce que la page montre                                                                                |
| ----------- | ------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| moins de 35 | **Express**   | Chaussettes RS 100 (11/100)         | prix à la paire, pointure → taille, lots, trois bénéfices, achat                                     |
| 35 à 65     | **Équilibre** | (aucun produit fourni dans ce cas)  | bénéfices d’abord, puis taille et usage                                                              |
| plus de 65  | **Expert**    | Vélo gravel GRVL AF (92/100)        | géométrie par taille, vue éclatée, charge et pression, stock par taille, garanties, Seconde Vie      |
| article d’eau | **Conditions** | combinaison, chaussons néoprène… | conditions du spot en tête (eau, vent, vagues) et conseils tirés de la fiche                         |

Le score combine cinq signaux lus dans la fiche : prix (35 points), richesse technique (20), niveau de pratique (15), sécurité (15) et durée de vie (15). **Aucun identifiant de produit n’apparaît dans le moteur** : une autre fiche du catalogue donne une autre page.

## Démarrer

Il faut Node 22 et un accès MongoDB (local ou Atlas).

```bash
npm install
cp .env.example .env.local   # MongoDB et adresse d'Écume
npm run import               # charge data/*.json dans MongoDB
npm run dev                  # http://localhost:3001
```

Écume (l’application du sujet national) tourne sur le port 3000. Elle fournit les conditions des spots. Si elle ne répond pas, les fiches s’affichent sans contexte.

## Déploiement Vercel

Production : [vestiaire.siraj-ai.com](https://vestiaire.siraj-ai.com), projet `vestiaire` dans l’espace Vercel `kharachi`. Le fichier `vercel.json` impose le preset Next.js pour déployer les pages et les API.

Le projet se déploie comme une application Next.js complète sous Node.js 22, avec des fonctions serveur et MongoDB Atlas. Les produits, le plan des fiches et les API sont lus ou calculés à la requête ; les réponses du catalogue portent `Cache-Control: no-store`. Aucun export statique n’est utilisé.

Variables de production à configurer dans Vercel : `MONGODB_URI` (sensible), `MONGODB_DB=vestiaire`, `ECUME_URL=https://ecume.siraj-ai.com` et `ECUME_PUBLIC_URL=https://ecume.siraj-ai.com`. Les fichiers `.env*` restent exclus des transferts de source. `GET /api/health` vérifie Atlas et la présence des produits ; l’import initial se lance explicitement avec `npm run import`.

`Dockerfile` conserve la variante autonome pour un hébergement Docker. Le mode `standalone` est désactivé automatiquement dans Vercel.

## Pages de l’application

| Adresse                                 | Rôle                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------ |
| `/`                                     | catalogue et échelle d’engagement                                                          |
| `/produit/[slug]`                       | la fiche composée ; `?spot=hossegor-la-graviere` ajoute les conditions du spot             |
| `/comparer`                             | les fiches côte à côte, dans des écrans de téléphone                                       |
| `/jury`                                 | coller ou charger n’importe quelle fiche JSON, la retoucher, voir la page se recomposer    |
| `/api/produits`, `/api/produits/[slug]` | liste et détail (fiche normalisée et plan de page) ; `?brut=1` renvoie la fiche d’origine  |
| `POST /api/apercu`                      | compose une fiche envoyée, sans rien enregistrer                                           |

## Accessibilité et confort

L’interface reprend désormais la direction visuelle de [Nexa](https://nexa.mr/) : fond `#04060C`, surfaces `#0A0E1C` et `#0E1428`, bleu `#0062FF`, lumières `#4D8DFF`, texte `#F3F5FB` et police Sharp Jazeera. Les trois graisses sont hébergées localement dans `public/fonts/sharp-jazeera/`, depuis les fichiers du site de référence. Les thèmes clair et sombre restent disponibles.

`src/components/NavLiens.tsx` porte le header : navigation centrale en verre avec témoin lumineux, panneau Produits accessible au clavier, réglages de lecture et bouton principal. Sous 900 px, la navigation devient un dock flottant. Les composants partagés dans `src/components/ui/` et les fiches produit utilisent la même palette. `src/app/globals.css` définit les rôles sémantiques ; `src/app/experience.css` définit la navigation, l’accueil, les effets et le pied de page. Les photos et les échantillons gardent les couleurs réelles des produits.

Le panneau **Confort de lecture** se règle une fois et vaut pour tout le site :

- niveau de pratique, débutant ou expert : en débutant, les mots techniques deviennent cliquables et ouvrent leur définition (glossaire de 28 termes) ;
- lecture épurée en cinq informations ;
- taille du texte jusqu’à 200 %, police Atkinson Hyperlegible, espacement élargi ;
- réduction des animations ;
- thème sombre (par défaut), clair ou système.

La fiche se lit aussi à voix haute (synthèse vocale du navigateur), avec pause et choix de la vitesse.

## Structure

```
data/                 fiches Decathlon du défi + glossaire
scripts/importer.ts   validation, normalisation, import MongoDB
src/lib/
  normaliser.ts       fiche brute → produit lisible, avec les anomalies relevées
  extraire.ts         lecture des textes : plages de taille, géométrie, pression, garanties…
  score.ts            les cinq signaux et le score
  plan.ts             registre des modules et composition de la page
  tailles.ts usage.ts combinaison.ts   calculs de taille, de pression et d'épaisseur de combinaison
  conditions.ts       lecture de l'API d'Écume
src/components/fiche/ modules de la page, héros, vue éclatée, lecture épurée
```

## Vérifications

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Les 15 tests portent sur les données réelles : géométrie du vélo, pointures, prix à la paire, forme de page, date de fin de promotion, bascule « Conditions » d’un article d’eau, calculs de taille et de combinaison, partage de la connexion MongoDB et reconnexion après une panne passagère.

L’étude complète du défi (données, anomalies, idées) se trouve dans `ni_2026/defis/decathlon/`.
