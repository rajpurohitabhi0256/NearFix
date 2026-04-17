/* ============================================================
   routes/contactRoutes.js
   Contact Form & Reviews Routes
   ============================================================ */

const express = require('express');
const router  = express.Router();
const { body, param } = require('express-validator');

const {
  submitContact, getAllContacts, updateContactStatus,
  submitReview, getApprovedReviews, getAllReviews,
  moderateReview, deleteReview
} = require('../controllers/contactController');

const { authenticate, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

/* ── Validation Rules ── */
const contactRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
  body('phone').optional().isMobilePhone('en-IN').withMessage('Enter a valid phone number.'),
  body('message').trim().notEmpty().withMessage('Message is required.')
    .isLength({ min: 10 }).withMessage('Message must be at least 10 characters.')
];

const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
  body('review_text').trim().notEmpty().withMessage('Review text is required.')
    .isLength({ min: 15 }).withMessage('Review must be at least 15 characters.')
];

/* ── Contact Routes ── */

// POST /api/contact  – public
router.post('/', contactRules, validate, submitContact);

// GET /api/contact  – admin only
router.get('/', authenticate, authorize('admin'), getAllContacts);

// PATCH /api/contact/:id/status  – admin only
router.patch('/:id/status', authenticate, authorize('admin'), updateContactStatus);

/* ── Review Routes ── */

// GET /api/contact/reviews  – public (approved only)
router.get('/reviews', getApprovedReviews);

// POST /api/contact/reviews  – authenticated users
router.post('/reviews', authenticate, reviewRules, validate, submitReview);

// GET /api/contact/reviews/all  – admin: all reviews
router.get('/reviews/all', authenticate, authorize('admin'), getAllReviews);

// PATCH /api/contact/reviews/:id/moderate  – admin
router.patch('/reviews/:id/moderate',
  authenticate, authorize('admin'),
  [body('is_approved').isBoolean().withMessage('is_approved must be true or false.')],
  validate,
  moderateReview
);

// DELETE /api/contact/reviews/:id  – admin
router.delete('/reviews/:id', authenticate, authorize('admin'), deleteReview);

module.exports = router;
