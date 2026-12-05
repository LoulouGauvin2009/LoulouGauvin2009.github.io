# Bubule — backend de livraison (Estrie seulement)

Petite API Node.js + Express. Elle valide que l'adresse de livraison est en
Estrie (Québec) et renvoie le lien de paiement Stripe correspondant au panier.

- **Aucune clé secrète Stripe** : le backend ne fait que valider et renvoyer
  un lien de paiement. Le paiement se fait ensuite sur la page Stripe.
- **Aucune base de données** : rien n'est stocké. Les demandes sont seulement
  journalisées (FSA du code postal + accepté/rejeté, jamais l'adresse complète).

## Lancer en local

```bash
npm install
npm start          # écoute sur http://localhost:3000 (PORT pour changer)
```

## Endpoints

### GET /api/health

```json
{ "ok": true }
```

### POST /api/checkout

Requête :

```json
{
  "items": [
    { "id": "detergent", "qty": 1, "preorder": true },
    { "id": "assouplisseur", "qty": 2, "preorder": false }
  ],
  "address": {
    "name": "Marie Tremblay",
    "street": "123 rue King Ouest",
    "city": "Sherbrooke",
    "postalCode": "J1H 1A1"
  }
}
```

- `items` : panier. `id` = `detergent` (7 $) ou `assouplisseur` (3 $),
  `qty` entier de 1 à 10, `preorder` = vrai quand le stock du produit est à 0.
- `address` : tous les champs sont requis.

Succès (code postal en Estrie) :

```json
{
  "ok": true,
  "url": "https://buy.stripe.com/00w7sE12uez77Sj6A767S0m",
  "inEstrie": true
}
```

Le site redirige ensuite le client vers `url` pour payer sur Stripe.

Erreurs (HTTP 400) :

| `error` | `message` |
|---|---|
| `outside_estrie` | Désolé, la livraison est limitée à l'Estrie pour le moment. |
| `invalid_postal_code` | Le code postal est invalide. |
| `invalid_cart` | Le panier est invalide. / La quantité doit être entre 1 et 10. |
| `missing_address` | L'adresse de livraison est incomplète. |

## Vérification Estrie

Le code postal est normalisé (majuscules, espaces retirés), vérifié comme
code postal canadien (lettre-chiffre-lettre-chiffre-lettre-chiffre), puis ses
3 premiers caractères (FSA) doivent faire partie de la liste de l'Estrie
(région 05), 31 préfixes :

G0M, G0N, G0Y, G6B, J0A, J0B, J0C, J0E, J0H, J0J, J1A, J1C, J1E, J1G, J1H,
J1J, J1K, J1L, J1M, J1N, J1R, J1S, J1T, J1X, J2G, J2H, J2J, J2K, J2L, J2M, J2N

Tout le reste est rejeté — dont Montréal (codes en H).

## Choix du lien Stripe

Même logique que `checkout()` dans `boutique.html` (les liens sont copiés
tels quels du `PRODUCTS` du site) :

- **Un seul type de produit** : lien à quantité fixe 1–10 (achat ou
  précommande selon `preorder`). Quantité > 10 (impossible via l'API, qui
  plafonne à 10) : lien générique ajustable, le client règle la quantité
  sur Stripe.
- **Plusieurs types de produits** : lien panier combiné
  `https://buy.stripe.com/dRm6oAfXofDba0r7Eb67S0b` (détergent 7 $ +
  assouplisseur 3 $, quantités ajustables sur Stripe).

## Déploiement

Voir [DEPLOY.md](DEPLOY.md) (Render, offre gratuite).
