// Bubule — backend de livraison (moins d'une heure de Granby et Shefford)
//
// Valide l'adresse de livraison et renvoie le lien de paiement Stripe
// correspondant au panier. Aucune clé secrète Stripe, aucune base de données.
// Le paiement se fait ensuite sur la page Stripe (Payment Link).
//
// Endpoints :
//   GET  /api/health   -> { ok: true }
//   POST /api/checkout -> { ok: true, url, inZone: true } ou 400 { ok: false, error, message }

const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------------------------------------------------------------------
// Liens Stripe — copiés tels quels du PRODUCTS de boutique.html.
// Ne pas modifier ici sans mettre à jour le site aussi (et inversement).
// ---------------------------------------------------------------------------
const PRODUCTS = {
  detergent: {
    id: 'detergent',
    price: 7,
    // Liens génériques ajustables (quantité > 10, le client règle sur Stripe)
    purchase: 'https://buy.stripe.com/7sY5kw7qS2QpgoP1fN67S00',
    preorder: 'https://buy.stripe.com/8x2bIUdPg3Ut2xZ0bJ67S05',
    // Liens à quantité fixe 1-10 (quantité verrouillée)
    purchaseQty: {
      '1': 'https://buy.stripe.com/dRmbIUh1s9eNc8z9Mj67S0c',
      '2': 'https://buy.stripe.com/00w7sEbH89eNegH1fN67S0d',
      '3': 'https://buy.stripe.com/6oUeV69z01Ml7SjaQn67S0e',
      '4': 'https://buy.stripe.com/00w00c9z04Yx2xZaQn67S0f',
      '5': 'https://buy.stripe.com/3cIcMY12ucqZa0r3nV67S0g',
      '6': 'https://buy.stripe.com/9B64gs4eG0IhgoPbUr67S0w',
      '7': 'https://buy.stripe.com/cNieV6aD4cqZ1tVcYv67S0x',
      '8': 'https://buy.stripe.com/6oU14g26ydv38Wn5w367S0y',
      '9': 'https://buy.stripe.com/cNifZa12u0Ih3C3f6D67S0z',
      '10': 'https://buy.stripe.com/6oU9AM6mO2Qp0pRaQn67S0A'
    },
    preorderQty: {
      '1': 'https://buy.stripe.com/00w7sE12uez77Sj6A767S0m',
      '2': 'https://buy.stripe.com/aFa3co7qS3Ut8Wn7Eb67S0n',
      '3': 'https://buy.stripe.com/9B67sEfXo2Qp5Kb9Mj67S0o',
      '4': 'https://buy.stripe.com/4gMeV65iKbmV7Sj9Mj67S0p',
      '5': 'https://buy.stripe.com/fZu6oAcLc4Yx5Kb5w367S0q',
      '6': 'https://buy.stripe.com/bJe9AM8uWfDb0pR6A767S0G',
      '7': 'https://buy.stripe.com/14AfZa4eGbmV7Sj7Eb67S0H',
      '8': 'https://buy.stripe.com/3cI00c3aCaiRgoPaQn67S0I',
      '9': 'https://buy.stripe.com/14AaEQbH84Yx3C32jR67S0J',
      '10': 'https://buy.stripe.com/4gM5kw4eGdv3fkL0bJ67S0K'
    }
  },
  assouplisseur: {
    id: 'assouplisseur',
    price: 3,
    // Liens génériques ajustables (quantité > 10, le client règle sur Stripe)
    purchase: 'https://buy.stripe.com/14AbIU9z08aJa0r8If67S06',
    preorder: 'https://buy.stripe.com/3cI5kw12ufDbdcD5w367S07',
    // Liens à quantité fixe 1-10 (quantité verrouillée)
    purchaseQty: {
      '1': 'https://buy.stripe.com/9B600c7qS1MlegH1fN67S0h',
      '2': 'https://buy.stripe.com/aFafZa3aC8aJ2xZ5w367S0i',
      '3': 'https://buy.stripe.com/cNi4gs26ydv37SjgaH67S0j',
      '4': 'https://buy.stripe.com/00w3co26ybmV3C30bJ67S0k',
      '5': 'https://buy.stripe.com/7sY00c3aCaiRa0r7Eb67S0l',
      '6': 'https://buy.stripe.com/14A9AM8uW9eNdcD5w367S0B',
      '7': 'https://buy.stripe.com/7sYaEQ8uWfDbc8zbUr67S0C',
      '8': 'https://buy.stripe.com/7sYdR26mO2Qpc8z3nV67S0D',
      '9': 'https://buy.stripe.com/bJe5kw3aC3Ut2xZ8If67S0E',
      '10': 'https://buy.stripe.com/4gM9AMbH80IhgoPe2z67S0F'
    },
    preorderQty: {
      '1': 'https://buy.stripe.com/5kQbIU8uW3Uta0r6A767S0r',
      '2': 'https://buy.stripe.com/7sY9AM26y0IhfkL1fN67S0s',
      '3': 'https://buy.stripe.com/9B600cfXo9eNa0r9Mj67S0t',
      '4': 'https://buy.stripe.com/6oUcMYfXoaiR1tVcYv67S0u',
      '5': 'https://buy.stripe.com/dRm28kfXobmVdcDgaH67S0v',
      '6': 'https://buy.stripe.com/7sYbIU8uWbmVc8z2jR67S0L',
      '7': 'https://buy.stripe.com/4gM14g7qSdv3a0r6A767S0M',
      '8': 'https://buy.stripe.com/00w9AM9z03Ut1tV5w367S0N',
      '9': 'https://buy.stripe.com/8x25kwh1s2Qp3C39Mj67S0O',
      '10': 'https://buy.stripe.com/9B6fZadPg62B4G75w367S0P'
    }
  }
};

// Lien combiné (panier avec plusieurs types de produits)
const CART_URL = 'https://buy.stripe.com/dRm6oAfXofDba0r7Eb67S0b';

// Codes postaux (FSA = 3 premiers caractères) de la zone de livraison :
// moins d'une heure de route de Granby et Shefford.
// 35 préfixes. Tout le reste (dont Montréal, codes en H) est rejeté.
const ZONE_FSA = new Set([
  'J0A', 'J0B', 'J0E',
  'J1C', 'J1E', 'J1G', 'J1H', 'J1J', 'J1K', 'J1L', 'J1M', 'J1N',
  'J1R', 'J1S', 'J1T', 'J1X',
  'J2A', 'J2B', 'J2C', 'J2E', 'J2G', 'J2H', 'J2J', 'J2K', 'J2L', 'J2M',
  'J2N', 'J2R', 'J2S', 'J2T', 'J2W', 'J2X', 'J2Y',
  'J3A', 'J3B'
]);

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------

// CORS : le site est sur bubuledetergent.me / GitHub Pages, on accepte tout.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

app.use(express.json());

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function fail(res, status, error, message) {
  return res.status(status).json({ ok: false, error, message });
}

// Journal : FSA + accepté/rejeté seulement. JAMAIS l'adresse complète.
function logCheckout(fsa, outcome, detail) {
  const ts = new Date().toISOString();
  console.log(`[${ts}] checkout FSA=${fsa || '?'} ${outcome}${detail ? ' ' + detail : ''}`);
}

function normalizePostalCode(raw) {
  if (typeof raw !== 'string') return null;
  return raw.toUpperCase().replace(/\s+/g, '');
}

function isCanadianPostalCode(code) {
  // Lettre-chiffre-lettre-chiffre-lettre-chiffre (ex. J1H1A1)
  return /^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(code);
}

// Même logique que checkout() dans boutique.html :
// - un seul type de produit -> lien à quantité fixe 1-10 (achat ou précommande
//   selon le stock), sinon lien générique ajustable
// - plusieurs types -> lien panier combiné
function resolveCheckoutUrl(items) {
  if (items.length === 1) {
    const it = items[0];
    const p = PRODUCTS[it.id];
    const fixed = it.preorder ? p.preorderQty : p.purchaseQty;
    if (it.qty >= 1 && it.qty <= 10 && fixed && fixed[String(it.qty)]) {
      return fixed[String(it.qty)];
    }
    // Quantité > 10 : lien générique ajustable (le client règle sur Stripe).
    // Inatteignable via l'API (qty plafonnée à 10), gardé pour parité avec le site.
    return (it.preorder ? p.preorder : p.purchase) + '?quantity=' + it.qty;
  }
  return CART_URL;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/checkout', (req, res) => {
  const body = req.body || {};

  // 1. Panier
  const rawItems = body.items;
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    logCheckout(null, 'rejected', 'invalid_cart');
    return fail(res, 400, 'invalid_cart', 'Le panier est vide ou invalide.');
  }
  // Fusionne les doublons (même produit envoyé deux fois)
  const merged = {};
  for (const it of rawItems) {
    if (!it || typeof it !== 'object') {
      logCheckout(null, 'rejected', 'invalid_cart');
      return fail(res, 400, 'invalid_cart', 'Le panier est invalide.');
    }
    if (!PRODUCTS[it.id]) {
      logCheckout(null, 'rejected', 'invalid_cart');
      return fail(res, 400, 'invalid_cart', 'Le panier contient un produit inconnu.');
    }
    if (!Number.isInteger(it.qty) || it.qty < 1 || it.qty > 10) {
      logCheckout(null, 'rejected', 'invalid_cart');
      return fail(res, 400, 'invalid_cart', 'La quantité doit être entre 1 et 10.');
    }
    if (merged[it.id]) {
      merged[it.id].qty += it.qty;
      merged[it.id].preorder = merged[it.id].preorder || it.preorder === true;
    } else {
      merged[it.id] = { id: it.id, qty: it.qty, preorder: it.preorder === true };
    }
  }
  const items = Object.values(merged);
  if (items.some((it) => it.qty > 10)) {
    logCheckout(null, 'rejected', 'invalid_cart');
    return fail(res, 400, 'invalid_cart', 'La quantité maximum est de 10 par produit.');
  }

  // 2. Adresse (tous les champs requis)
  const a = body.address;
  if (!a || typeof a !== 'object') {
    logCheckout(null, 'rejected', 'missing_address');
    return fail(res, 400, 'missing_address', "L'adresse de livraison est incomplète.");
  }
  for (const f of ['name', 'street', 'city', 'postalCode']) {
    if (typeof a[f] !== 'string' || a[f].trim() === '') {
      logCheckout(null, 'rejected', 'missing_address');
      return fail(res, 400, 'missing_address', "L'adresse de livraison est incomplète.");
    }
  }

  // 3. Code postal : format canadien, puis zone de livraison
  const code = normalizePostalCode(a.postalCode);
  if (!code || !isCanadianPostalCode(code)) {
    logCheckout(code ? code.slice(0, 3) : null, 'rejected', 'invalid_postal_code');
    return fail(res, 400, 'invalid_postal_code', 'Le code postal est invalide.');
  }
  const fsa = code.slice(0, 3);
  if (!ZONE_FSA.has(fsa)) {
    logCheckout(fsa, 'rejected', 'outside_zone');
    return fail(res, 400, 'outside_zone', 'Désolé, la livraison est limitée à moins d\u2019une heure de Granby et Shefford pour le moment.');
  }

  // 4. Succès : renvoie le lien Stripe correspondant au panier
  const url = resolveCheckoutUrl(items);
  const detail = items.map((it) => it.id + 'x' + it.qty + (it.preorder ? '(précommande)' : '')).join(',');
  logCheckout(fsa, 'accepted', detail);
  return res.json({ ok: true, url, inZone: true });
});

// JSON mal formé
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return fail(res, 400, 'invalid_cart', 'La requête est invalide.');
  }
  next(err);
});

app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'not_found', message: 'Route inconnue.' });
});

app.listen(PORT, () => {
  console.log(`Bubule backend en écoute sur le port ${PORT}`);
});
