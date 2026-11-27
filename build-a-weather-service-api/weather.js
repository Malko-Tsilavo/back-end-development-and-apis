
import express from 'express'

// Create an independent router to organize weather-related endpoints.
const router = express.Router()

// Define the cities supported by the weather service.
const SUPPORTED_CITIES = ['London', 'Paris', 'Tokyo']

// GET /api/weather
// Return the list of cities supported by the API.
router.get('/', (req, res) => {
    res.status(200).json({
        cities: SUPPORTED_CITIES
    })
})

// GET /api/weather/:city
// Retrieve current weather information for a specific city.
router.get("/:city", async (req, res) => {

    // Extract the city name from the URL parameters.
    const { city } = req.params;

    try {
        // Make an asynchronous HTTP request to the external weather API.
        const response = await fetch(
            `https://weather-proxy.freecodecamp.rocks/api/city/${city}`,
        );

        // Parse the API response from JSON into a JavaScript object.
        const data = await response.json();

        // Return only the relevant weather information to the client.
        res.status(200).json({
            city: data.name,
            temperature: data.main.temp,
            description: data.weather[0].description,
        });

    } catch (error) {
        // Handle request or response-processing errors.
        // Return HTTP 404 with an informative error message.
        res.status(404).json({
            error: `Could not fetch weather data for "${city}".`
        });
    }
});

// Export the router so it can be mounted in the main Express application.
export default router
