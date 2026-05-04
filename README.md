# Geocode Server

API de géocodage Node.js pour transformer une adresse en coordonnées (géocodage) et faire l'inverse (géocodage inverse).

Le service utilise deux providers OpenStreetMap :
- `Nominatim`
- `Photon`

Il exécute automatiquement un fallback sur le provider suivant si le premier échoue, et propose un cache Redis optionnel ainsi qu’un contrôle de débit.

---

## Fonctionnalités

- `/api/geocode?address=` : géocodage d’une adresse textuelle
- `/api/reverse?lat=&lon=` : géocodage inverse à partir de coordonnées
- Protection par clé API via l’en-tête `access_key`
- Rate limiting Redis pour limiter les requêtes par utilisateur/IP
- Caching Redis des résultats pour réduire les appels externes
- Monitoring de santé via `/health`
- Ping keep-alive pour maintenir le service actif sur Render

---

## Installation

1. Cloner le dépôt

```bash
git clone <repository-url>
cd geocode-server
```

2. Installer les dépendances

```bash
npm install
```

3. Démarrer en développement

```bash
npm run dev
```

4. Démarrer en production

```bash
npm start
```

---

## Variables d’environnement

Créez un fichier `.env` ou configurez ces variables dans votre environnement :

```bash
PORT=3000
ACCESS_KEY=ma_clef_secrete
RENDER_URL=https://mon-app-render-url.example.com
REDIS_URL=redis://<host>:<port>
APP_NAME=geocode-server/1.0
```

### Description

- `PORT` : port du serveur Express (par défaut `3000`)
- `ACCESS_KEY` : clé attendue dans l’en-tête `access_key`
- `RENDER_URL` : URL publique du service utilisée pour :
  - la génération de clés de cache
  - le ping keep-alive toutes les 10 minutes
- `REDIS_URL` : URL Redis optionnelle pour cache et rate limiting
- `APP_NAME` : identifiant envoyé au provider Nominatim dans le header `User-Agent`

> Note : `RENDER_URL` est importante si vous souhaitez utiliser le cache Redis et le keep-alive.

---

## Routes API

### GET /api/geocode

Recherche les coordonnées d’une adresse.

Paramètres query :
- `address` (requis) : adresse à géocoder

Headers :
- `access_key` : clé d’authentification

Exemple :

```bash
curl "http://localhost:3000/api/geocode?address=Paris France" \
  -H "access_key: ma_clef_secrete"
```

Réponse :
- tableau d’objets avec `lat`, `lon`, `displayName`, `type`, et autres champs selon le provider

### GET /api/reverse

Recherche l’adresse à partir de coordonnées.

Paramètres query :
- `lat` (requis)
- `lon` (requis)

Headers :
- `access_key`

Exemple :

```bash
curl "http://localhost:3000/api/reverse?lat=48.8566&lon=2.3522" \
  -H "access_key: ma_clef_secrete"
```

Réponse :
- objet avec `lat`, `lon`, `displayName` et un objet `address`

### GET /health

Endpoint de monitoring simple :

```bash
curl http://localhost:3000/health
```

Réponse :
- `{ "status": "ok" }`

---

## Architecture du projet

- `src/index.js` : serveur Express, middleware global, routes
- `src/routes/geocode.js` : routes API et validation des paramètres
- `src/providers/index.js` : logique de fallback entre providers
- `src/providers/nominatim.js` : provider Nominatim OpenStreetMap
- `src/providers/photon.js` : provider Photon
- `src/middleware/cache.js` : cache Redis
- `src/middleware/rateLimiting.js` : limitation de débit basée sur Redis
- `src/middleware/validate.js` : vérification de la clé d’API
- `src/utils/keepAlive.js` : ping périodique pour maintenir le service actif
- `src/utils/normalize.js` : fichier utilitaire vide / placeholder

---

## Comportement du cache et du fallback

- Le service tente d’abord le provider Nominatim.
- Si Nominatim échoue ou ne retourne aucun résultat, il passe à Photon.
- Lorsqu’une réponse est trouvée, elle est stockée dans Redis via la clé construite à partir de `RENDER_URL` + chemin de requête.
- Si Redis est indisponible, l’application continue de fonctionner sans caching et sans rate limiting.

---

## Sécurité

- Les endpoints `geocode` et `reverse` exigent l’en-tête `access_key`.
- `helmet()` est utilisé pour durcir les en-têtes HTTP.
- `cors()` est activé pour autoriser les requêtes cross-origin.
- `compression()` compresse les réponses JSON.

---

## Dépannage

- Si `ACCESS_KEY` n’est pas valide, le serveur renvoie `401`.
- Si `address`, `lat` ou `lon` manquent, le serveur renvoie `400`.
- Si tous les providers échouent, le serveur renvoie `502`.
- Si Redis n’est pas accessible, l’application logge un avertissement et continue sans cache.

---

## Conseils

- Pour déployer sur Render, configurez `RENDER_URL` avec l’URL publique du service.
- Pour la production, utilisez un Redis managé et une clé `ACCESS_KEY` forte.
- Vérifiez que `APP_NAME` est défini pour respecter les règles de Nominatim sur le User-Agent.
