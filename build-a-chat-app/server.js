
import http from 'http';
import fs from 'fs';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = 3001;

// Broadcast a message to all connected WebSocket clients
function broadcast(payload) {
  // Convert the JavaScript object into a JSON string
  const message = JSON.stringify(payload);

  // Iterate through all connected WebSocket clients
  wss.clients.forEach((client) => {

    // Check whether the client's connection is open
    if (client.readyState === WebSocket.OPEN) {

      // Send the message to this client
      client.send(message);
    }
  });
}

// Create an HTTP server
const server = http.createServer((req, res) => {
    try {
        // Read the HTML file synchronously
        const data = fs.readFileSync('./public/index.html');

        // Set the HTTP status code and response content type
        res.writeHead(200, {
            'Content-Type': 'text/html'
        });

        // Send the HTML content to the client
        res.end(data);

    } catch (error) {
        // Handle errors if the HTML file cannot be read
        res.writeHead(500, {
            'Content-Type': 'text/plain'
        });

        res.end('Error when reading file');
    }
});

// Attach a WebSocket server to the existing HTTP server
const wss = new WebSocketServer({ server });

// Listen for new WebSocket connections
wss.on('connection', (socket, req) => {

    // Extract the username from the URL query parameters
    // Example: ws://localhost:3001?username=Malko
    const username = new URL(req.url, "http://localhost").searchParams.get(
        "username",
    );

    // Notify all connected clients that a new user has joined
    broadcast({
        type: 'system',
        text: `${username} joined`
    });

    // Listen for incoming messages from this client
    socket.on('message', (data) => {

        // Convert the received message into a JavaScript object
        // Extract the username and text properties
        const { username, text } = JSON.parse(data.toString());

        // Broadcast the chat message to all connected clients,
        // including the sender
        broadcast({
            type: 'chat',
            username,
            text
        });
    });

    // Listen for this client's disconnection
    socket.on('close', () => {

        // Notify all remaining connected clients that this user left
        broadcast({
            type: 'system',
            text: `${username} left`
        });
    });
});

// Start the HTTP and WebSocket server
server.listen(PORT, () => {
    console.log("Chat server running at http://localhost:3001");
});
