
import express from 'express'
import weatherRouter from './weather.js'
import path from "path";
import { fileURLToPath } from "url";

// Convert the current ES module URL into a filesystem path.
// This is necessary because __filename and __dirname are not available by default in ES modules.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize the Express application.
const app = express()
const PORT = 3000

// Serve the homepage.
// sendFile() sends an HTML file located in the public directory.
app.get('/', (req, res) => {
    // res.send('Welcome') // Alternative: send a simple text response.
    res.sendFile(path.join(__dirname, "public", "index.html"));
})

// Provide general information about the API, including its version and available endpoints.
app.get('/api/info', (req, res) => {
    res.json({
        name: "Weather Service API",
        version: "1.0.0",
        endpoints: ["/api/weather/:city", "/api/greet/:name", "/api/data"],
    });
})

// Health/status endpoint.
// Returns an HTTP 200 status to indicate that the endpoint is responding.
app.get('/api/status', (req, res) => {
    res.status(200).json({
        status: 200
    })
})

// GET endpoint for retrieving data.
app.get('/api/data', (req, res) => {
    res.status(200).json({
        status: 200
    })
})

// Dynamic route: extracts the name directly from the URL.
app.get('/api/greet/:name', (req, res) => {
    const name = req.params.name

    res.status(200).json({
        name: name
    })
})

// Documentation endpoint.
// Redirects the client to the API information endpoint.
app.get('/docs', (req, res) => {
    // res.status(200).json({ name: "test" }) // Alternative JSON response.
    res.redirect('/api/info')
})

// Define multiple HTTP methods for the same endpoint.
// GET retrieves data, while POST creates or submits data.
app.route('/api/data')
    .post((req, res) => {
        // HTTP 201 indicates that a resource was successfully created.
        res.status(201).json()
    })

// Mount the weather router.
// All requests beginning with /api/weather are forwarded to weatherRouter.
// Example: /api/weather/London
app.use('/api/weather', weatherRouter)

// Serve static files (HTML, CSS, JavaScript, images) from the public directory.
app.use(express.static(path.join(__dirname, "public")))

// Start the HTTP server and listen for incoming requests on PORT.
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})
