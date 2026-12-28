// middleware/auth.js - checks WHO the user is (authentication)
// and WHAT they are allowed to do (role-based access control, RBAC).
const jwt = require('jsonwebtoken');

// The React app sends:  Authorization: Bearer <token>
function getTokenFromRequest(req) {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) {
        return header.slice(7);
    }
    return null;
}

// 1. verifyToken: the user MUST be logged in
function verifyToken(req, res, next) {
    const token = getTokenFromRequest(req);
    if (!token) {
        return res.status(401).json({ error: 'Please log in first.' });
    }
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, ... }
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
}

// 2. requireAdmin: the logged-in user must have role = 'admin' (use after verifyToken)
function requireAdmin(req, res, next) {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied. Admins only.' });
    }
    next();
}

// 3. optionalAuth: logged in is OK, not logged in is also OK
function optionalAuth(req, res, next) {
    const token = getTokenFromRequest(req);
    if (token) {
        try {
            req.user = jwt.verify(token, process.env.JWT_SECRET);
        } catch (err) {
            // bad token: treat the visitor as not logged in
        }
    }
    next();
}

module.exports = { verifyToken, requireAdmin, optionalAuth };
