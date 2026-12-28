// routes/auth.js - Signup and Login
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();

// Create a token that contains the user's id and role, valid for 1 day
function sendAuth(res, status, user) {
    const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    );
    res.status(status).json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
}

// POST /api/auth/signup
router.post('/signup', (req, res) => {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !name.trim() || !email || !password) {
        return res.status(400).json({ error: 'Name, email and password are required.' });
    }
    if (name.trim().length > 100) {
        return res.status(400).json({ error: 'Name is too long.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'Enter a valid email.' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Never store the real password: store its bcrypt hash.
    // The role is ALWAYS 'user' here, nobody can make themselves admin by signing up.
    const hashedPassword = bcrypt.hashSync(password, 10);
    const sql = 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)';
    db.query(sql, [name.trim(), email.trim().toLowerCase(), hashedPassword, 'user'], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ error: 'This email is already registered.' });
            }
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not create the account.' });
        }
        sendAuth(res, 201, { id: result.insertId, name: name.trim(), email: email.trim().toLowerCase(), role: 'user' });
    });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    const sql = 'SELECT * FROM users WHERE email = ?';
    db.query(sql, [email.trim().toLowerCase()], (err, results) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Server error.' });
        }

        // Same message for "no such email" and "wrong password" (do not tell attackers which one)
        if (results.length === 0 || !bcrypt.compareSync(password, results[0].password)) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }
        sendAuth(res, 200, results[0]);
    });
});

module.exports = router;
