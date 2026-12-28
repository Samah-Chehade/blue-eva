// routes/products.js - CRUD for perfumes
//   GET    /api/products       everyone
//   GET    /api/products/:id   everyone
//   POST   /api/products       admin only
//   PUT    /api/products/:id   admin only
//   DELETE /api/products/:id   admin only
const express = require('express');
const db = require('../db');
const { verifyToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const CATEGORIES = ['For Her', 'For Him', 'Unisex'];

// Returns an error message if the product data is wrong, or null if it is OK
function validateProduct(body) {
    const { name, category, price50, price100, image } = body;

    if (!name || !name.trim()) return 'Name is required.';
    if (name.trim().length > 100) return 'Name is too long.';
    if (!CATEGORIES.includes(category)) return 'Category must be For Her, For Him or Unisex.';
    if (!Number.isInteger(Number(price50)) || Number(price50) <= 0) return 'Price (50 ml) must be a positive whole number.';
    if (!Number.isInteger(Number(price100)) || Number(price100) <= 0) return 'Price (100 ml) must be a positive whole number.';
    if (!image || !/^[\w-]+\.(jpg|jpeg|png|webp)$/i.test(image)) return 'Image must be a file name like mer-claire.jpg.';
    return null;
}

// READ: all products
router.get('/', (req, res) => {
    const sql = 'SELECT * FROM products ORDER BY id';
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not load products.' });
        }
        res.json(results);
    });
});

// READ: one product
router.get('/:id', (req, res) => {
    const sql = 'SELECT * FROM products WHERE id = ?';
    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not load the product.' });
        }
        if (results.length === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        res.json(results[0]);
    });
});

// CREATE (admin only)
router.post('/', verifyToken, requireAdmin, (req, res) => {
    const problem = validateProduct(req.body);
    if (problem) return res.status(400).json({ error: problem });

    const { name, category, price50, price100, image, top_notes, heart_notes, base_notes, description } = req.body;
    const sql = `INSERT INTO products
        (name, category, price50, price100, image, top_notes, heart_notes, base_notes, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [name.trim(), category, Number(price50), Number(price100), image,
                    top_notes || '', heart_notes || '', base_notes || '', description || ''];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not add the product.' });
        }
        db.query('SELECT * FROM products WHERE id = ?', [result.insertId], (err2, rows) => {
            if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Product added, but could not be loaded.' });
        }
            res.status(201).json(rows[0]);
        });
    });
});

// UPDATE (admin only)
router.put('/:id', verifyToken, requireAdmin, (req, res) => {
    const problem = validateProduct(req.body);
    if (problem) return res.status(400).json({ error: problem });

    const { name, category, price50, price100, image, top_notes, heart_notes, base_notes, description } = req.body;
    const sql = `UPDATE products SET
        name = ?, category = ?, price50 = ?, price100 = ?, image = ?,
        top_notes = ?, heart_notes = ?, base_notes = ?, description = ?
        WHERE id = ?`;
    const values = [name.trim(), category, Number(price50), Number(price100), image,
                    top_notes || '', heart_notes || '', base_notes || '', description || '', req.params.id];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not update the product.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        db.query('SELECT * FROM products WHERE id = ?', [req.params.id], (err2, rows) => {
            if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Product updated, but could not be loaded.' });
        }
            res.json(rows[0]);
        });
    });
});

// DELETE (admin only)
router.delete('/:id', verifyToken, requireAdmin, (req, res) => {
    const sql = 'DELETE FROM products WHERE id = ?';
    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            console.error('Database error:', err.message);
            return res.status(500).json({ error: 'Could not delete the product.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Product not found.' });
        }
        res.json({ message: 'Product deleted successfully!' });
    });
});

module.exports = router;
