/* ============================================================
   routes/adminRoutes.js
   Admin Dashboard & User Management Routes
   ============================================================ */

const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  getAllUsers, getUserById, createUser,
  toggleUserStatus, updateUserRole, getDashboard
} = require('../controllers/adminController');

const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

/* ── Validation Rules ── */
const createUserRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Valid email required.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('role').isIn(['professional', 'admin']).withMessage('Role must be professional or admin.')
];

/* ── Routes ── */

// GET /api/admin/dashboard
router.get('/dashboard', getDashboard);

// GET /api/admin/users
router.get('/users', getAllUsers);

// GET /api/admin/users/:id
router.get('/users/:id', getUserById);

// POST /api/admin/users  – create professional or admin
router.post('/users', createUserRules, validate, createUser);

// PATCH /api/admin/users/:id/toggle  – activate/deactivate
router.patch('/users/:id/toggle', toggleUserStatus);

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role',
  [body('role').isIn(['customer', 'professional', 'admin']).withMessage('Invalid role.')],
  validate,
  updateUserRole
);

module.exports = router;
