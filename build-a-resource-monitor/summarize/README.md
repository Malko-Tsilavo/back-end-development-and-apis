# Build a Resource Monitor

## Overview

This project is a real-time resource monitor built with Node.js and WebSockets. It collects system information and sends it to a browser dashboard every second.

The project demonstrates how an HTTP server and a WebSocket server can work together to deliver and update data in real time.

## 1. HTTP Server

The HTTP server is created using Node.js's built-in `http` module.

```js
const server = http.createServer((req, res) => {
    // Handle incoming HTTP requests
});
```

Its responsibility is to serve the frontend files:

- `/` → `public/index.html`
- `/script.js` → `public/script.js`

The `fs.readFile()` method reads the requested file, while the `Content-Type` header tells the browser how to interpret the response.

## 2. System Metrics

The built-in Node.js `os` module provides information about the operating system.

The `getMetrics()` function collects:

- **Load Average:** System load over the last 1, 5, and 15 minutes using `os.loadavg()`.
- **Free Memory:** Available RAM using `os.freemem()`.
- **Total Memory:** Total RAM using `os.totalmem()`.
- **Memory Usage:** Calculates the percentage of RAM currently in use.

Memory values are converted from bytes to megabytes using:

```js
os.freemem() / 1024 / 1024
```

Memory usage percentage is calculated using:

```js
((os.totalmem() - os.freemem()) / os.totalmem()) * 100
```

## 3. WebSocket Server

The `ws` package provides WebSocket functionality.

The WebSocket server is attached to the existing HTTP server:

```js
const wss = new WebSocketServer({ server });
```

This allows HTTP and WebSocket connections to share the same port.

### Client Connection

The `connection` event is triggered whenever a browser establishes a WebSocket connection.

```js
wss.on("connection", (socket) => {
    // Handle the connected client
});
```

### Sending Real-Time Data

`setInterval()` executes a callback every 1000 milliseconds.

```js
const interval = setInterval(() => {
    socket.send(JSON.stringify(getMetrics()));
}, 1000);
```

- `getMetrics()` collects the latest system information.
- `JSON.stringify()` converts the object into a JSON string.
- `socket.send()` sends the data to the connected browser.

### Connection Management

The server handles several WebSocket events:

- `message`: Receives messages from the client.
- `error`: Handles connection errors.
- `close`: Detects client disconnections.

When a client disconnects, `clearInterval(interval)` stops the recurring task and prevents unnecessary execution.

## 4. WebSocket Client

The browser establishes a WebSocket connection using the built-in `WebSocket` API:

```js
const socket = new WebSocket("ws://localhost:3000");
```

The `ws://` protocol is used because the local server does not use TLS encryption.

### Client Events

- `onopen`: Triggered when the connection is established.
- `onmessage`: Triggered when the server sends data.
- `onclose`: Triggered when the connection closes.
- `onerror`: Triggered when a communication error occurs.

### Receiving and Processing Data

```js
socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    updateMetrics(data);
};
```

The browser converts the received JSON string into a JavaScript object and passes it to `updateMetrics()`.

The `updateMetrics()` function updates the corresponding HTML elements using `document.getElementById()`.

## 5. Communication Flow

The application follows this sequence:

1. The browser requests the dashboard from the HTTP server.
2. The browser loads `index.html` and `script.js`.
3. `script.js` establishes a WebSocket connection.
4. The server detects the new connection.
5. The server collects system metrics every second.
6. The metrics are converted into JSON and sent to the browser.
7. The browser parses the received data and updates the dashboard.

## Key Concepts Learned

- HTTP server creation and request handling.
- Serving static files with Node.js.
- Using the `fs` module to read files.
- Collecting system information with the `os` module.
- Creating WebSocket servers with the `ws` package.
- Establishing WebSocket connections in the browser.
- Handling asynchronous events.
- Sending and receiving JSON data.
- Managing recurring operations with `setInterval()` and `clearInterval()`.
- Handling client connections and disconnections.

---

**Part of the freeCodeCamp Back End Development and APIs curriculum.**