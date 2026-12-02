
import http from "http"

// Helper functions - pre-provided. Do not modify.

// Updates the HTML elements with the latest metrics received from the server.
function updateMetrics({ loadAvg, freeMemMB, totalMemMB, memUsagePct }) {
  // Update memory information in the dashboard.
  document.getElementById("mem-usage").textContent = memUsagePct;
  document.getElementById("free-mem").textContent = freeMemMB;
  document.getElementById("total-mem").textContent = totalMemMB;

  // Display the system load averages for the last 1, 5 and 15 minutes.
  // toFixed(2) limits the displayed values to 2 decimal places.
  document.getElementById("load-1").textContent = loadAvg[0].toFixed(2);
  document.getElementById("load-5").textContent = loadAvg[1].toFixed(2);
  document.getElementById("load-15").textContent = loadAvg[2].toFixed(2);
}

// Updates the connection status displayed in the dashboard.
function setStatus(text) {
  document.getElementById("status").textContent = text;
}

// Create a WebSocket connection to the server.
// WebSocket uses ws:// because the local server does not use TLS.
const socket = new WebSocket("ws://localhost:3000");

// Triggered when the WebSocket connection is successfully established.
socket.onopen = () => {
  setStatus("Connected");
};

// Triggered whenever the server sends a message to the client.
socket.onmessage = (event) => {
  // Convert the received JSON string into a JavaScript object.
  const data = JSON.parse(event.data);

  // Update the dashboard with the received system metrics.
  updateMetrics(data);
};

// Triggered when the WebSocket connection is closed.
socket.onclose = () => {
  setStatus("Disconnected");
};

// Triggered when a WebSocket communication error occurs.
socket.onerror = (err) => {
  console.error("WebSocket error:", err);
};
