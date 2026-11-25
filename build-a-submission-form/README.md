# Build a Submission Form

Projet d’API HTTP construit avec Node.js et Express 5 (modules ES). Le serveur expose des routes d’exemple sous `/api`, analyse les corps de requête JSON et encodés en URL, journalise les requêtes et centralise la gestion des erreurs.

## Installation et démarrage

Prérequis : Node.js et npm.

```sh
npm install
npm start
```

La commande `npm start` exécute `node server.js`. L’application écoute sur le port `3000` : `http://localhost:3000`.

## Organisation du projet

- `server.js` crée l’application Express, démarre le serveur, configure les middlewares et monte le routeur API.
- `routes/api.routes.js` définit les routes sous `/api`.
- `middleware/error.middleware.js` contient le gestionnaire de routes inconnues et le gestionnaire final d’erreurs.
- `package.json` déclare Express comme dépendance et configure le projet en modules ES.

## Cycle de traitement des requêtes

Dans `server.js`, l’application configure les éléments suivants :

1. Le serveur commence à écouter sur le port `3000` et affiche son URL dans la console.
2. Un middleware journalise la méthode HTTP (`req.method`) et l’URL (`req.url`) de chaque requête, puis appelle `next()` pour poursuivre le traitement.
3. `express.urlencoded({ extended: true })` analyse les corps de requête encodés en URL et les rend disponibles dans `req.body`. L’option `extended: true` autorise l’analyse de valeurs imbriquées.
4. `express.json()` analyse les corps JSON et les rend également disponibles dans `req.body`.
5. Le routeur défini dans `routes/api.routes.js` est monté sur `/api`.
6. Si aucune route ne répond, `notFoundHandler` crée une erreur avec le statut `404` et la transmet avec `next(error)`.
7. `finalErrorHandler`, placé après les routes et le gestionnaire 404, produit la réponse d’erreur JSON.

L’ordre est important : les analyseurs doivent précéder les routes qui lisent `req.body`, et le gestionnaire final d’erreurs vient après les routes et le middleware 404.

## Routes API

| Méthode | Chemin | Comportement |
| --- | --- | --- |
| `GET` | `/api` | Répond avec le statut `200` et le texte `API is available!`. |
| `GET` | `/api/crash` | Transmet une erreur simulant une panne de base de données (`Database connection failed.`). Comme aucun statut n’est défini, elle devient une erreur `500`. |
| `GET` | `/api/bad-request` | Transmet une erreur de requête avec le message `Client-side data is missing.` et le statut `400`. |

Tout autre chemin non pris en charge, par exemple `/inconnu`, passe par le gestionnaire 404.

## Gestion des erreurs et middleware

### `notFoundHandler(req, res, next)`

Ce middleware est exécuté après le routeur API. Il construit le message `Url <chemin demandé> not found`, affecte le statut `404` à l’erreur, puis appelle `next(error)`. Le gestionnaire final peut ainsi formater la réponse au même endroit que les autres erreurs.

### `finalErrorHandler(err, req, res, next)`

Ce gestionnaire Express récupère le statut de `err.status`, ou utilise `500` si aucun statut n’est défini. Il journalise l’objet erreur sur le serveur avec `console.log(err)`. Pour une erreur `500`, le message envoyé au client est volontairement générique : `Internal Server Error (Check Server Logs)`. Pour les autres statuts, la réponse reprend `err.message`.

Toutes les erreurs gérées par ce middleware sont renvoyées au format JSON suivant :

```json
{
  "error": true,
  "status": 404,
  "message": "Url /inconnu not found"
}
```

Le statut HTTP réel correspond à la valeur du champ `status`. Le message détaillé de l’erreur interne `500` est conservé dans les journaux du serveur plutôt que renvoyé au client.

## Configuration

- Dépendance d’exécution : `express` (`^5.1.0`).
- Point d’entrée : `server.js`.
- Type de modules : ES modules (`"type": "module"`).
- Script disponible : `npm start`.
