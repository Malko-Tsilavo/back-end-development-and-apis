# Express 5 et Node.js --- Gestion des erreurs et cycle de vie du serveur

Ce document résume les notions étudiées autour des routes asynchrones
avec Express 5, de la gestion centralisée des erreurs et de l'objet
global `process` de Node.js.

------------------------------------------------------------------------

# 1. Routes asynchrones avec Express 5

Une route peut être déclarée avec `async` lorsqu'elle effectue des
opérations asynchrones : lecture d'un fichier, accès à une base de
données, appel d'une API, etc.

``` js
app.get('/accounts', async (req, res) => {
  const accounts = await getAccounts();
  res.json(accounts);
});
```

`await` attend le résultat de la Promise retournée par `getAccounts()`
avant de poursuivre l'exécution.

## Pourquoi peut-on supprimer certains `try...catch` avec Express 5 ?

Avec les anciennes versions d'Express, il fallait généralement
transmettre explicitement à Express les erreurs provenant d'une Promise
rejetée :

``` js
app.get('/accounts', async (req, res, next) => {
  try {
    const accounts = await getAccounts();
    res.json(accounts);
  } catch (err) {
    next(err);
  }
});
```

Avec **Express 5**, lorsqu'un handler `async` retourne une Promise
rejetée --- par exemple à cause d'une erreur lancée avec `throw` ou d'un
`await` qui échoue --- Express transmet automatiquement cette erreur au
middleware de gestion des erreurs.

On peut donc écrire :

``` js
app.get('/accounts', async (req, res) => {
  const accounts = await getAccounts();
  res.json(accounts);
});
```

Il n'est plus nécessaire d'ajouter un `try...catch` uniquement pour
appeler `next(err)`.

**Attention :** cela ne signifie pas qu'il faut supprimer tous les
`try...catch`. Ils restent utiles lorsqu'on veut traiter localement une
erreur, effectuer une récupération, retourner une réponse particulière
ou transformer l'erreur.

# 2. Créer et transmettre une erreur

On peut créer une erreur avec `new Error()`, lui ajouter un code HTTP,
puis la lancer avec `throw` :

``` js
if (!sender) {
  const err = new Error('Sender account not found');
  err.status = 404;
  throw err;
}
```

Dans un handler `async` d'Express 5, l'erreur est automatiquement
transmise au middleware d'erreur.

Codes utilisés dans l'exemple :

  Code    Signification           Exemple
  ------- ----------------------- ------------------------------------------------
  `400`   Bad Request             Champ obligatoire manquant ou montant invalide
  `404`   Not Found               Compte introuvable
  `409`   Conflict                Solde insuffisant
  `500`   Internal Server Error   Erreur serveur inattendue

## Middleware centralisé de gestion des erreurs

``` js
app.use((err, req, res, next) => {
  console.error('Error:', err.message);

  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});
```

Ce middleware reçoit l'erreur, l'affiche dans la console et renvoie une
réponse JSON avec le code HTTP approprié. Le `500` sert de valeur par
défaut si aucun statut n'a été défini.

Sa signature à quatre paramètres (`err, req, res, next`) permet à
Express de l'identifier comme middleware de gestion des erreurs.

# 3. L'ordre des middlewares

Le middleware `express.json()` analyse le corps JSON des requêtes et
rend les données disponibles dans `req.body`.

Il doit être enregistré avant les routes qui utilisent `req.body` :

``` js
const app = express();

app.use(express.json());

// Les routes viennent ensuite
app.post('/transfer', async (req, res) => {
  const { fromId, toId, amount } = req.body;
  // ...
});

// Le middleware d'erreur vient après les routes
app.use((err, req, res, next) => {
  // ...
});
```

Ordre général conseillé :

1.  Configuration de l'application.
2.  Middlewares généraux (`express.json()`, par exemple).
3.  Routes.
4.  Middleware de gestion des erreurs.

# 4. L'objet `process` de Node.js

`process` est un objet global fourni par Node.js. Il donne accès à des
informations sur le processus Node.js en cours d'exécution et permet
notamment d'interagir avec son environnement et son cycle de vie.

Il n'est pas nécessaire de l'importer.

## 4.1 `process.uptime()`

Retourne le temps, en secondes, pendant lequel le processus Node.js a
fonctionné.

``` js
console.log(process.uptime());
```

Dans une API, cela permet par exemple d'exposer la durée de
fonctionnement du serveur via une route de santé :

``` js
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime()
  });
});
```

La valeur est exprimée en secondes et peut être décimale.

## 4.2 `process.memoryUsage()`

Retourne un objet contenant plusieurs mesures de l'utilisation mémoire
du processus Node.js, exprimées en octets.

``` js
console.log(process.memoryUsage());
```

Les propriétés principales :

  -----------------------------------------------------------------------
  Propriété                           Signification
  ----------------------------------- -----------------------------------
  `rss`                               Mémoire résidente totale du
                                      processus en mémoire physique

  `heapTotal`                         Taille totale de la mémoire allouée
                                      au tas V8

  `heapUsed`                          Partie du tas V8 actuellement
                                      utilisée

  `external`                          Mémoire utilisée par des ressources
                                      C++ liées aux objets JavaScript

  `arrayBuffers`                      Mémoire utilisée pour les
                                      `ArrayBuffer` et
                                      `SharedArrayBuffer`, y compris les
                                      buffers Node.js
  -----------------------------------------------------------------------

Pour convertir les octets en mégaoctets :

``` js
const memory = process.memoryUsage();

const memoryInMB = {
  rss: (memory.rss / 1024 / 1024).toFixed(2),
  heapTotal: (memory.heapTotal / 1024 / 1024).toFixed(2),
  heapUsed: (memory.heapUsed / 1024 / 1024).toFixed(2),
  external: (memory.external / 1024 / 1024).toFixed(2)
};

console.log(memoryInMB);
```

Cela facilite la lecture des informations de mémoire. `heapUsed` et
`heapTotal` concernent le tas JavaScript de V8, tandis que `rss` donne
une vision plus large de la mémoire résidente du processus.

## 4.3 `process.env`

`process.env` donne accès aux variables d'environnement du processus.

``` js
console.log(process.env.NODE_ENV);
console.log(process.env.PORT);
```

Ces variables permettent de configurer l'application sans inscrire
directement toutes les valeurs dans le code.

Exemple :

``` js
const PORT = process.env.PORT || 9000;
```

Si `PORT` est défini dans l'environnement, il sera utilisé ; sinon, le
serveur utilisera `9000`.

## 4.4 `process.argv`

`process.argv` contient les arguments passés au lancement du programme
Node.js.

``` js
console.log(process.argv);
```

Par exemple, avec :

``` bash
node server.js development
```

Le tableau contient notamment le chemin de l'exécutable Node.js, le
chemin du fichier exécuté et l'argument `development`.

Pour récupérer les arguments ajoutés par l'utilisateur :

``` js
const args = process.argv.slice(2);
console.log(args);
```

## 4.5 `process.on()`

`process.on()` permet d'écouter des événements émis par le processus
Node.js.

Dans notre serveur, nous l'utilisons pour écouter `SIGTERM` et `SIGINT`.

``` js
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Closing server...');

  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Closing server...');

  server.close(() => {
    console.log('Server closed.');
    process.exit(0);
  });
});
```

### `SIGINT` --- interruption

`SIGINT` est généralement envoyé lorsque l'utilisateur interrompt le
programme depuis le terminal, par exemple avec `Ctrl + C`.

### `SIGTERM` --- demande d'arrêt

`SIGTERM` est un signal qui demande au processus de s'arrêter. Il est
notamment utilisé par des outils de gestion de processus, des
environnements de déploiement ou des systèmes d'orchestration.

La différence essentielle :

-   `SIGINT` correspond généralement à une interruption demandée depuis
    le terminal.
-   `SIGTERM` correspond généralement à une demande d'arrêt envoyée par
    un autre processus ou un outil système.

## 4.6 `server.close()` et `process.exit()`

Lorsqu'on démarre le serveur avec :

``` js
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

`app.listen()` retourne un objet serveur HTTP, que l'on conserve dans la
variable `server`.

`server.close(callback)` :

-   arrête le serveur d'accepter de nouvelles connexions ;
-   attend la fermeture des connexions actives avant d'exécuter son
    callback, sous réserve du comportement des connexions et de la
    version de Node.js ;
-   permet donc de fermer le serveur proprement.

C'est ce qu'on appelle un **graceful shutdown** (arrêt gracieux).

`process.exit(0)` termine ensuite explicitement le processus Node.js. Le
code `0` indique une fin normale ; un code différent de `0` est
généralement utilisé pour signaler une erreur.

En pratique, une application peut aussi devoir fermer ses autres
ressources avant de terminer : connexions à la base de données,
consommateurs de messages, tâches en arrière-plan, etc.

# 5. Route de santé `/health`

On peut combiner certaines informations de `process` pour créer une
route qui expose l'état du serveur :

``` js
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});
```

Les informations retournées :

-   `status` : indique que la route répond ;
-   `uptime` : durée de fonctionnement du processus ;
-   `memoryUsage` : mesures de consommation mémoire ;
-   `timestamp` : date et heure de génération de la réponse au format
    ISO 8601.

Cette route constitue un point de contrôle simple. Elle ne garantit
toutefois pas à elle seule que toutes les dépendances de l'application,
comme la base de données, fonctionnent correctement.

# 6. Démarrer et arrêter le serveur proprement

Exemple de démarrage :

``` js
const server = app.listen(PORT, () => {
  console.log(`Tiny Bank API running on http://localhost:${PORT}`);
});
```

On conserve la référence retournée par `app.listen()` afin de pouvoir
fermer le serveur plus tard.

Lorsqu'un signal d'arrêt est reçu :

1.  le programme détecte le signal avec `process.on()` ;
2.  il appelle `server.close()` ;
3.  le serveur cesse d'accepter de nouvelles connexions et termine la
    fermeture de celles qui sont actives ;
4.  le callback est exécuté ;
5.  le processus se termine avec `process.exit(0)`.

Cette approche évite de couper brutalement le serveur pendant qu'il
traite encore des requêtes.

------------------------------------------------------------------------

# 7. À retenir

## Express 5

-   Une route `async` convient aux opérations asynchrones.
-   Express 5 transmet automatiquement au middleware d'erreur les rejets
    de Promise des handlers asynchrones.
-   On peut supprimer le `try...catch` dont le seul rôle était d'appeler
    `next(err)`.
-   `throw err` permet de signaler une erreur depuis un handler
    asynchrone.
-   Un middleware centralisé maintient un format d'erreur cohérent.
-   `express.json()` doit être placé avant les routes qui utilisent
    `req.body`.
-   Le middleware de gestion des erreurs doit être placé après les
    routes.
-   `try...catch` reste utile lorsqu'un traitement local de l'erreur est
    nécessaire.

## Node.js --- `process`

-   `process` est un objet global de Node.js.
-   `process.uptime()` indique depuis combien de temps le processus
    fonctionne.
-   `process.memoryUsage()` fournit des informations sur la mémoire
    utilisée.
-   `process.env` permet de lire les variables d'environnement.
-   `process.argv` permet de lire les arguments de lancement.
-   `process.on()` permet d'écouter des événements et des signaux.
-   `SIGINT` est généralement lié à `Ctrl + C`.
-   `SIGTERM` est une demande d'arrêt envoyée au processus.
-   `server.close()` permet de fermer le serveur proprement.
-   `process.exit(0)` termine le processus avec un code de sortie
    indiquant le succès.

**Idée principale :** Express 5 simplifie la remontée des erreurs
asynchrones, tandis que l'objet `process` permet de surveiller le
processus Node.js et de gérer son arrêt proprement.
