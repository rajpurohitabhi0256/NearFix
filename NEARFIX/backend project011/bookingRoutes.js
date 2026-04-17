/* ============================================================
   routes/bookingRoutes.js
   Booking Routes – Create, Read, Update, Cancel
   ============================================================ */

const express = require('express');
const router  = express.Router();
const { body, param } = require('express-validator');

const {
  createBooking, getAllBookings, getBookingById,
  getMyBookings, updateBookingStatus, cancelBooking, getStats
} = require('../controllers/bookingController');

const { authenticate, authorize, optionalAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

/* ── Validation Rules ── */
const bookingRules = [
  body('name').trim().notEmpty().withMessage('Full name is required.'),
  body('phone')
    .notEmpty().withMessage('Phone number is required.')
    .matches(/^[\d\s\+\-\(\)]{8,15}$/).withMessage('Enter a valid phone number.'),
  body('email').optional().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
  body('address').trim().notEmpty().withMessage('Service address is required.'),
  body('service').notEmpty().withMessage('Please select a service type.'),
  body('booking_date')
    .notEmpty().withMessage('Booking date is required.')
    .isISO8601().withMessage('Enter a valid date (YYYY-MM-DD).'),
  body('booking_time').notEmpty().withMessage('Preferred time slot is required.')
];

const statusUpdateRules = [
  param('id').isInt().withMessage('Invalid booking ID.'),
  body('status')
    .notEmpty().withMessage('Status is required.')
    .isIn(['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Invalid status value.')
];

/* ── Routes ── */

// POST /api/bookings  – public (optionalAuth to link to user)
router.post('/', optionalAuth, bookingRules, validate, createBooking);

// GET /api/bookings/stats  – admin only
router.get('/stats', authenticate, authorize('admin'), getStats);

// GET /api/bookings/my  – customer's own bookings
router.get('/my', authenticate, getMyBookings);

// GET /api/bookings  – admin: all bookings
router.get('/', authenticate, authorize('admin'), getAllBookings);

// GET /api/bookings/:id  – admin or owner
router.get('/:id', authenticate, getBookingById);

// PATCH /api/bookings/:id/status  – admin only
router.patch('/:id/status', authenticate, authorize('admin'), statusUpdateRules, validate, updateBookingStatus);

// DELETE /api/bookings/:id  – cancel (customer or admin)
router.delete('/:id', authenticate, cancelBooking);

module.exports = router;
