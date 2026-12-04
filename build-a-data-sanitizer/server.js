
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import { inputCleaner, inputValidator } from './middleware.js';

const app = express();
const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: false }));

// Redirect homepage to form
app.get('/', (req, res) => {
    res.redirect('/form');
});

// Serve HTML form
app.get('/form', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Process submitted form
app.post(
    '/submit',
    inputCleaner,
    inputValidator,
    (req, res) => {
        res.json({
            username: req.body.username,
            comment: req.body.comment
        });
    }
);

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
