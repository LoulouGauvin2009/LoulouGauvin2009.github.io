# Déployer le backend Bubule sur Render (offre gratuite)

Le backend vit dans le dossier `backend/` du dépôt GitHub
`LoulouGauvin2009/LoulouGauvin2009.github.io` (le même dépôt que le site).

## Option A — Blueprint (le plus simple)

1. Pousser le dossier `backend/` dans le dépôt (il contient `server.js`,
   `package.json` et ce fichier `render.yaml`).
2. Sur [dashboard.render.com](https://dashboard.render.com) : **New → Blueprint**,
   connecter le dépôt, choisir le fichier `backend/render.yaml`.
3. Render crée le service `bubule-backend`. L'URL sera du type
   `https://bubule-backend.onrender.com`.

## Option B — manuel

1. Pousser le dossier `backend/` dans le dépôt.
2. Sur [dashboard.render.com](https://dashboard.render.com) : **New → Web Service**,
   connecter le dépôt `LoulouGauvin2009/LoulouGauvin2009.github.io`.
3. Remplir :
   - **Name** : `bubule-backend`
   - **Root Directory** : `backend`
   - **Environment** : `Node`
   - **Build Command** : `npm install`
   - **Start Command** : `node server.js`
   - **Instance Type** : `Free`
4. Cliquer **Create Web Service**. Render déploie et donne l'URL
   (ex. `https://bubule-backend.onrender.com`).

## Après le déploiement

- Tester : `https://bubule-backend.onrender.com/api/health` doit répondre
  `{"ok": true}`.
- Mettre à jour le site (boutique + pages produits) pour appeler
  `POST https://bubule-backend.onrender.com/api/checkout` au lieu d'aller
  directement sur Stripe, et rediriger vers l'`url` renvoyée.

## À savoir (offre gratuite)

- Le service s'endort après ~15 minutes sans trafic : la première requête
  peut prendre 30 à 60 secondes (le temps qu'il se réveille). Le site doit
  afficher un message d'attente pendant la vérification de l'adresse.
- `PORT` est fourni automatiquement par Render, le serveur le lit déjà.
- Aucune variable d'environnement secrète n'est nécessaire.
