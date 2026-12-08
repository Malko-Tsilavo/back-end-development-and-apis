# Family Movie Watchlist API — Course Notes

## 1. Express Middleware

A middleware is a function executed during the request-response cycle.

```js
function middleware(req, res, next) {
  // Perform an operation
  next();
}
```

- `req`: incoming request.
- `res`: response sent to the client.
- `next()`: passes control to the next middleware or handler.
- `return res.status(...).json(...)`: sends a response and stops the current execution path.

Middleware can be applied globally, to a route group, or to a specific route.

```js
app.use(express.json());
app.use("/api/watchlist", authenticate);
```

## 2. JWT Authentication

JWT (JSON Web Token) allows the server to identify an authenticated user.

### Creating a token

```js
const token = jwt.sign(
  { id: user.id, username: user.username, role: user.role },
  secret
);
```

The payload contains user information encoded in the token.

### Sending a token

The client sends it in the HTTP Authorization header:

```http
Authorization: Bearer <token>
```

### Verifying a token

```js
req.user = jwt.verify(token, secret);
```

If valid, the decoded payload becomes available through `req.user`.

**Important:** Use the same secret for signing and verifying tokens.

## 3. Authentication vs Authorization

- **Authentication:** Who are you? Is your token valid?
- **Authorization:** Are you allowed to perform this action?

Authentication middleware verifies the token and populates `req.user`.

Authorization middleware checks the user's role and permissions.

## 4. Role-Based Access Control

The project has two roles:

- `parent`: can modify any user's watchlist.
- `child`: can modify only their own watchlist.

```js
if (
  req.user.role === "child" &&
  Number(req.params.userId) !== Number(req.user.id)
) {
  return res.status(403).json({ error: "Access denied" });
}

next();
```

HTTP `403 Forbidden` means the user is authenticated but doesn't have permission.

Remember that `req.params` values are strings. Convert them when comparing against numeric IDs.

## 5. REST API Methods

| Method | Purpose | Expected status |
|---|---|---|
| GET | Retrieve a watchlist | 200 |
| POST | Add a movie | 201 |
| PUT | Update a movie | 200 |
| DELETE | Remove a movie | 200 |

Example route with middleware:

```js
app.post(
  "/api/watchlist/:userId/movies",
  authenticate,
  authorizeModification,
  (req, res) => {
    // Add movie
  }
);
```

Middleware executes in the order it is registered.

## 6. Route Parameters and Request Body

Route:

```js
/api/watchlist/:userId/movies/:movieId
```

Parameters:

```js
req.params.userId
req.params.movieId
```

Request data:

```js
req.body
```

`express.json()` parses JSON request bodies.

## 7. JSON File Database

The project uses JSON files to persist data.

```js
const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
```

Writing:

```js
fs.writeFileSync(
  filePath,
  JSON.stringify(data, null, 2)
);
```

- `JSON.parse()` converts JSON text into JavaScript data.
- `JSON.stringify()` converts JavaScript data into JSON text.
- `null, 2` formats the JSON with indentation.

## 8. Array Operations

Finding a movie:

```js
const index = list.findIndex(movie => movie.id === movieId);
```

Updating a movie:

```js
list[index] = { ...list[index], ...updates, id: movieId };
```

Deleting a movie:

```js
list.splice(index, 1);
```

Adding a movie:

```js
list.push(movie);
```

## 9. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request succeeded |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Missing or invalid authentication |
| 403 | Authenticated but forbidden |
| 404 | Resource not found |
| 500 | Server error |

## 10. Security Essentials

- Never expose passwords or password hashes in API responses.
- Protect private routes with authentication middleware.
- Verify permissions before modifying resources.
- Use a consistent JWT secret.
- Avoid trusting user-supplied IDs without authorization checks.
- Validate request bodies before writing data.

## Request Flow

Client → Express Router → Authentication → Authorization → Controller → Database → Response

## Key Takeaways

- JWT establishes identity.
- Middleware separates authentication and authorization.
- `next()` allows the request to continue.
- HTTP methods represent CRUD operations.
- Route parameters identify resources.
- JSON parsing and serialization allow file-based persistence.
- Status codes communicate the result of an API operation.
