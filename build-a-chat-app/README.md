# WebSocket Chat Server

A real-time chat server built with **Node.js**, **HTTP**, and **WebSockets** using the `ws` package.

The application allows multiple clients to connect to a WebSocket server, exchange messages in real time, and receive notifications when users join or leave the chat.

## Features

- **HTTP Server:** Serves the chat interface from `./public/index.html`.
- **WebSocket Server:** Handles real-time, bidirectional communication between clients.
- **User Identification:** Retrieves usernames from URL query parameters.
- **Join Notifications:** Broadcasts a system message when a user connects.
- **Real-time Messaging:** Broadcasts chat messages to all connected clients, including the sender.
- **Leave Notifications:** Broadcasts a system message when a user disconnects.
- **Client Management:** Sends messages only to clients with open WebSocket connections.

## Technologies Used

- Node.js
- HTTP module
- File System (`fs`) module
- WebSocket (`ws`) package
- JavaScript (ES Modules)

## Project Structure

```text
.
├── public/
│   └── index.html
├── server.js
├── package.json
└── README.md
```

## Installation

**1. Clone the repository**

```bash
git clone <repository-url>
```

**2. Navigate to the project directory**

```bash
cd <project-directory>
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the server**

```bash
npm start
```

The server will start at:

```text
http://localhost:3001
```

## WebSocket Connection

Clients can connect to the WebSocket server using a username in the URL query string:

```text
ws://localhost:3001?username=Malko
```

## Message Format

All messages exchanged between clients and the server use JSON.

### 1. User Joined

When a client connects, the server broadcasts:

```json
{
  "type": "system",
  "text": "Malko joined"
}
```

### 2. Chat Message

Clients send messages using the following format:

```json
{
  "username": "Malko",
  "text": "Hello everyone!"
}
```

The server broadcasts:

```json
{
  "type": "chat",
  "username": "Malko",
  "text": "Hello everyone!"
}
```

### 3. User Left

When a client disconnects, the server broadcasts:

```json
{
  "type": "system",
  "text": "Malko left"
}
```

## How It Works

1. The HTTP server reads and serves `public/index.html`.
2. A WebSocket server is attached to the existing HTTP server.
3. When a client connects, its username is extracted from the URL.
4. A system notification is broadcast to all connected clients.
5. When a client sends a message, the server parses the incoming JSON and broadcasts it to everyone.
6. When a client disconnects, the server notifies the remaining connected clients.

## Learning Objectives

This project demonstrates practical usage of:

- Creating HTTP servers with `http.createServer()`.
- Reading files with the Node.js File System module.
- Creating WebSocket servers with the `ws` package.
- Handling WebSocket events: `connection`, `message`, and `close`.
- Broadcasting messages to multiple connected clients.
- Working with JSON serialization and parsing.
- Managing client connection states using `WebSocket.OPEN`.

---

**Project:** WebSocket Chat Server  
**Port:** 3001  
**Status:** Completed