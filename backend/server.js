// server.js - Blue Eva REST API (Node.js + Express + MySQL)
const express = require('express');
const cors = require('cors');
require('dotenv').config({ quiet: true });

if (!process.env.JWT_SECRET) {
    console.error('Missing JWT_SECRET in backend/.env');
    process.exit(1);
}

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const messageRoutes = require('./routes/messages');

const app = express();

// Middleware
// FRONTEND_URL can hold several addresses separated by commas
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',');
app.use(cors({ origin: allowedOrigins }));   // allow requests from the React frontend
app.use(express.json());                     // parse incoming JSON payloads

// Routes
app.get('/', (req, res) => res.json({ message: 'Blue Eva API is running.' }));
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/messages', messageRoutes);

// Unknown URL -> 404
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found.' });
});

// Global error handler (must have 4 parameters)
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON in the request.' });
    }
    console.error('Server error:', err.message);
    res.status(500).json({ error: 'Internal server error.' });
});

// Start the server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
