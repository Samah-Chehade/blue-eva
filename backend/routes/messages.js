// routes/messages.js - Contact form messages
//   POST /api/messages   everyone (if logged in, the message is linked to the user)
//   GET  /api/messages   admin only
const express = require('express');
const db = require('../db');
const { verifyToken, requireAdmin, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// CREATE: save a message sent from the Contact page
router.post('/', optionalAuth, (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !message || !message.trim()) {
        return res.status(400).json({ error: 'Name, email and message are required.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: 'Enter a valid email.' });
    }
    if (name.trim().length > 100 || message.trim().length > 2000) {
        return res.status(400).json({ error: 'Name or message is too long.' });
    }

    // user_id is the FOREIGN KEY: null for visitors, the user's id for logged-in users
    const userId = req.user ? req.user.id : null;
    const sql = 'INSERT INTO messages (user_id, name, email, message) VALUES (?, ?, ?, ?)';
    db.query(sql, [userId, name.trim(), email.trim(), message.trim()], (err, result) => {
        if (err) {
            if (err.code === 'ER_NO_REFERENCED_ROW_2') {
                return res.status(401).json({ error: 'Please log in again.' });
            }
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not save your message.' });
        }
        res.status(201).json({ id: result.insertId, message: 'Message sent successfully!' });
    });
});

// READ: all messages (admin only). LEFT JOIN brings the sender's account name from users.
router.get('/', verifyToken, requireAdmin, (req, res) => {
    const sql = `SELECT m.id, m.name, m.email, m.message, m.created_at, u.name AS account_name
                 FROM messages m
                 LEFT JOIN users u ON m.user_id = u.id
                 ORDER BY m.created_at DESC, m.id DESC`;
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not load messages.' });
        }
        res.json(results);
    });
});

module.exports = router;
