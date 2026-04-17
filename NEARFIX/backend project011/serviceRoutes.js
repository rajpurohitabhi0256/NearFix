/* ============================================================
   routes/serviceRoutes.js
   Services Routes – Public listing + Admin CRUD
   ============================================================ */

const express = require('express');
const router  = express.Router();
const { body } = require('express-validator');

const {
  getAllServices, getService,
  createService, updateService, deleteService
} = require('../controllers/serviceController');

const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

/* ── Validation Rules ── */
const serviceRules = [
  body('name').trim().notEmpty().withMessage('Service name is required.'),
  body('slug').trim().notEmpty().withMessage('Service slug is required.')
    .matches(/^[a-z0-9\-]+$/).withMessage('Slug must be lowercase letters, numbers, and hyphens only.'),
  body('base_price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number.')
];

/* ── Routes ── */

// GET /api/services  – public
router.get('/', getAllServices);

// GET /api/services/:id  – public
router.get('/:id', getService);

// POST /api/services  – admin only
router.post('/', authenticate, authorize('admin'), serviceRules, validate, createService);

// PUT /api/services/:id  – admin only
router.put('/:id', authenticate, authorize('admin'), updateService);

// DELETE /api/services/:id  – admin only (soft delete)
router.delete('/:id', authenticate, authorize('admin'), deleteService);

module.exports = router;
