
// Import Node.js modules.
import http from "http"; // Creates the HTTP server.
import fs from "fs";     // Reads HTML and JavaScript files.
import { WebSocketServer } from "ws"; // Creates the WebSocket server.
import os from "os";     // Retrieves operating system information.

// Port used by both the HTTP and WebSocket server.
const PORT = 3000;

// Collect system metrics using the Node.js OS module.
function getMetrics() {
    return {
        // System load averages over the last 1, 5 and 15 minutes.
        loadAvg: os.loadavg(),

        // Available RAM converted from bytes to megabytes.
        freeMemMB: (os.freemem() / 1024 / 1024).toFixed(0),

        // Total RAM converted from bytes to megabytes.
        totalMemMB: (os.totalmem() / 1024 / 1024).toFixed(0),

        // Calculate the percentage of RAM currently being used.
        memUsagePct: (
            ((os.totalmem() - os.freemem()) / os.totalmem()) *
            100
        ).toFixed(1),
    };
}

// Create the HTTP server.
// This server handles browser requests for the dashboard files.
const server = http.createServer((req, res) => {
    let pathFile = '';
    let contentType = '';

    // Serve the main HTML page when the browser requests "/".
    if (req.url === "/") {
        pathFile = './public/index.html';
        contentType = 'text/html';

    // Serve the browser-side JavaScript when "/script.js" is requested.
    } else if (req.url === '/script.js') {
        pathFile = './public/script.js';
        contentType = 'application/javascript';

    // Return a 404 response for unsupported routes.
    } else {
        res.writeHead(404);
        return res.end("Not Found");
    }

    // Read the requested file asynchronously.
    fs.readFile(pathFile, (err, data) => {

        // Return an internal server error if the file cannot be read.
        if (err) {
            res.writeHead(500);
            return res.end("Error reading file");
        }

        // Send a successful response with the appropriate content type.
        res.writeHead(200, {
            "Content-Type": contentType
        });

        // Send the file contents to the browser.
        res.end(data);
    });
});

// Attach a WebSocket server to the existing HTTP server.
// Both HTTP and WebSocket connections use the same port.
const wss = new WebSocketServer({ server });

// Triggered whenever a new client establishes a WebSocket connection.
wss.on("connection", (socket) => {
    console.log("Client connected");

    // Send updated system metrics to this client every second.
    // setInterval returns an ID that can later be used to stop the interval.
    const interval = setInterval(() => {

        // Convert the metrics object into JSON and send it to the client.
        socket.send(JSON.stringify(getMetrics()));

    }, 1000);

    // Triggered when the client sends a message to the server.
    socket.on("message", (data) => {
        console.log("Received:", data.toString());
    });

    // Handle WebSocket errors.
    socket.on("error", (err) => {
        console.error("Socket error:", err);
    });

    // Triggered when the client disconnects.
    socket.on("close", () => {

        // Stop sending metrics to avoid keeping an unnecessary interval running.
        clearInterval(interval);

        console.log("Client disconnected");
    });
});

// Start the HTTP server and listen for incoming connections.
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
