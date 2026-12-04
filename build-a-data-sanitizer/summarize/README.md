# Node.js Backend – Middleware, ES Modules & Request Handling

This README summarizes important backend concepts encountered while building the Data Sanitizer project.

## 1. Middleware

Middleware functions execute during the request-response lifecycle. They can process incoming requests, modify data, perform validation, or send responses.

### Middleware structure

```js
function middleware(req, res, next) {
    // Perform an operation

    next();
}
```

- `req`: Contains information about the incoming request.
- `res`: Used to send a response to the client.
- `next`: Passes control to the next middleware.

### Middleware execution order

```js
app.post(
    '/submit',
    inputCleaner,
    inputValidator,
    finalHandler
);
```

Express executes middleware sequentially:

1. `inputCleaner` sanitizes the submitted data.
2. `inputValidator` validates the username.
3. `finalHandler` processes the request if validation succeeds.

**Important:** Calling `next()` continues execution. Sending a response without calling `next()` ends the request-response cycle.

### Input cleaning

```js
req.body.username = req.body.username.toLowerCase();
```

Converts the username to lowercase.

```js
req.body.comment = req.body.comment.replace(/<[^>]*>/g, '');
```

Removes HTML tags from the comment.

Modifying `req.body` directly ensures that subsequent middleware receives the sanitized values.

### Input validation

```js
const username = String(req.body.username ?? '');

if (username.length >= 3) {
    return next();
}

return res.redirect('/form?error=Username%20must%20be%20at%20least%203%20characters.');
```

- `String()` converts the value into a string.
- `?? ''` provides an empty string if the value is null or undefined.
- `.length` retrieves the number of characters.
- `next()` continues execution when validation succeeds.
- `res.redirect()` redirects the client when validation fails.

The `return` prevents execution from continuing after calling `next()` or sending a response.

---

## 2. ES Modules: `import` and `export`

Node.js supports ES Modules using `import` and `export`.

To enable ES Modules in a project, add the following property to `package.json`:

```json
{
    "type": "module"
}
```

### Exporting functions

```js
export { inputCleaner, inputValidator };
```

Makes functions available to other modules.

### Importing functions

```js
import { inputCleaner, inputValidator } from './middleware.js';
```

Imports the exported functions.

**Important:** With ES Modules, use the `.js` extension when importing local JavaScript files.

---

## 3. Understanding `__filename` and `__dirname`

In ES Modules, `__filename` and `__dirname` are not automatically available.

They can be recreated using:

```js
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
```

### What do they represent?

| Variable | Purpose |
|---|---|
| `import.meta.url` | Returns the URL of the current module |
| `fileURLToPath()` | Converts a file URL into a filesystem path |
| `__filename` | Absolute path of the current file |
| `__dirname` | Absolute path of the directory containing the current file |

Example:

```text
file:///workspaces/project/server.js
```

After conversion:

```text
/workspaces/project/server.js
```

And `__dirname` becomes:

```text
/workspaces/project
```

### Why use them?

They help locate files relative to the current module.

```js
path.join(__dirname, 'public', 'index.html');
```

`path.join()` combines path segments into a valid filesystem path.

Result:

```text
/workspaces/project/public/index.html
```

Useful when reading files, serving HTML pages, or accessing configuration files.

---

## 4. Request Body Parsing

When a client sends data through an HTTP request, the data is commonly included in the request body.

Express needs appropriate middleware to parse that data and make it accessible through `req.body`.

### `express.urlencoded()`

```js
app.use(express.urlencoded({ extended: false }));
```

Parses URL-encoded form submissions.

For example, an HTML form can send:

```text
username=Malko&comment=Hello+World
```

Express converts it into an object accessible through:

```js
req.body.username;
req.body.comment;
```

### Understanding `extended: false`

This option determines how URL-encoded data is parsed.

| Setting | Behavior |
|---|---|
| `false` | Uses Node.js query-string parsing; suitable for simple key-value pairs |
| `true` | Uses the `qs` library; supports nested objects and richer structures |

For ordinary HTML forms, `false` is generally sufficient.

### `express.json()`

```js
app.use(express.json());
```

Parses JSON request bodies.

For example, a frontend might send:

```json
{
    "username": "Malko"
}
```

After parsing, the data is accessible through:

```js
req.body.username;
```

### Difference between the two

| Middleware | Content type | Typical use |
|---|---|---|
| `express.urlencoded()` | `application/x-www-form-urlencoded` | HTML forms |
| `express.json()` | `application/json` | REST API requests |

Both can be used in the same application.

**Important:** `req.body` is not automatically populated. You need the appropriate body-parsing middleware before your routes.

---

## 5. Important Response Methods

Express provides several methods for handling HTTP responses.

| Method | Purpose |
|---|---|
| `res.send()` | Sends a response |
| `res.json()` | Sends a JSON response |
| `res.redirect()` | Redirects the client to another URL |
| `res.status()` | Sets the HTTP status code |
| `res.sendFile()` | Sends a file to the client |

### Examples

Send JSON:

```js
res.json({
    username: req.body.username,
    comment: req.body.comment
});
```

Redirect:

```js
res.redirect('/form');
```

Serve an HTML file:

```js
res.sendFile(path.join(__dirname, 'public', 'index.html'));
```

---

## 6. Key Takeaways

| Concept | Purpose |
|---|---|
| Middleware | Processes requests during the request-response lifecycle |
| `req` | Contains incoming request information |
| `res` | Handles the response sent to the client |
| `next()` | Passes control to the next middleware |
| `req.body` | Contains parsed request data |
| `express.urlencoded()` | Parses HTML form submissions |
| `express.json()` | Parses JSON request bodies |
| `__filename` | Absolute path of the current file |
| `__dirname` | Directory containing the current file |
| `import.meta.url` | URL of the current ES module |
| `fileURLToPath()` | Converts a file URL into a filesystem path |
| `path.join()` | Combines filesystem path segments |

### Final principle

Middleware allows you to separate request processing into reusable functions. Body-parsing middleware makes submitted data accessible, validation ensures the data meets requirements, and response methods determine how the server responds to the client.