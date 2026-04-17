/* ============================================================
   routes/authRoutes.js
   Authentication Routes – Register, Login, Profile
   ============================================================ */

const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  register, login, getProfile, updateProfile, changePassword
} = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate         = require('../middleware/validate');

/* ── Validation Rules ── */
const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ min: 2, max: 60 }),
  body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('phone').optional().isMobilePhone('en-IN').withMessage('Enter a valid Indian phone number.'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.')
];

const loginRules = [
  body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.')
];

const updateProfileRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('phone').optional().isMobilePhone('en-IN').withMessage('Enter a valid phone number.')
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required.'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.')
];

/* ── Routes ── */

// POST /api/auth/register
router.post('/register', registerRules, validate, register);

// POST /api/auth/login
router.post('/login', loginRules, validate, login);

// GET /api/auth/me  (protected)
router.get('/me', authenticate, getProfile);

// PUT /api/auth/me  (protected)
router.put('/me', authenticate, updateProfileRules, validate, updateProfile);

// PUT /api/auth/change-password  (protected)
router.put('/change-password', authenticate, changePasswordRules, validate, changePassword);

module.exports = router;
