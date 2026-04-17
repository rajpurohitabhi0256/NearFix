/* ============================================================
   controllers/authController.js
   User Registration, Login, Profile Management
   ============================================================ */

const bcrypt  = require('bcryptjs');
const { db }  = require('../config/database');
const { signToken, dbGet, dbRun } = require('../utils/helpers');

/* ── Register new user ── */
const register = async (req, res, next) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check if email already exists
    const existing = await dbGet(db, 'SELECT id FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const result = await dbRun(db,
      'INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)',
      [name, email.toLowerCase(), phone || null, hashedPassword]
    );

    const token = signToken({ id: result.id, email, role: 'customer' });

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: { id: result.id, name, email, role: 'customer' }
    });
  } catch (err) {
    next(err);
  }
};

/* ── Login ── */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await dbGet(db,
      'SELECT * FROM users WHERE email = ? AND is_active = 1',
      [email.toLowerCase()]
    );

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id:    user.id,
        name:  user.name,
        email: user.email,
        phone: user.phone,
        role:  user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get current user profile ── */
const getProfile = async (req, res, next) => {
  try {
    const user = await dbGet(db,
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

/* ── Update profile ── */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    await dbRun(db,
      'UPDATE users SET name = ?, phone = ?, updated_at = datetime("now") WHERE id = ?',
      [name, phone || null, req.user.id]
    );

    res.json({ success: true, message: 'Profile updated successfully.' });
  } catch (err) {
    next(err);
  }
};

/* ── Change password ── */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await dbGet(db, 'SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    const hashed = await bcrypt.hash(newPassword, 12);
    await dbRun(db,
      'UPDATE users SET password = ?, updated_at = datetime("now") WHERE id = ?',
      [hashed, req.user.id]
    );

    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getProfile, updateProfile, changePassword };
