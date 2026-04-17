/* ============================================================
   middleware/auth.js
   JWT Authentication & Role-based Authorization Middleware
   ============================================================ */

const jwt = require('jsonwebtoken');
const { db } = require('../config/database');

/* ── Verify JWT Token ── */
const authenticate = (req, res, next) => {
  try {
    // Support Bearer token in Authorization header OR cookie
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch user from DB to ensure still active
    db.get(
      'SELECT id, name, email, phone, role, is_active FROM users WHERE id = ?',
      [decoded.id],
      (err, user) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error.' });
        if (!user || !user.is_active) {
          return res.status(401).json({ success: false, message: 'User not found or account deactivated.' });
        }
        req.user = user;
        next();
      }
    );
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

/* ── Role-based Authorization ── */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires role: ${roles.join(' or ')}.`
      });
    }
    next();
  };
};

/* ── Optional Auth (doesn't fail if no token) ── */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      db.get('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id], (err, user) => {
        if (!err && user) req.user = user;
        next();
      });
    } else {
      next();
    }
  } catch {
    next();
  }
};

module.exports = { authenticate, authorize, optionalAuth };
