/* ============================================================
   controllers/bookingController.js
   Booking Creation, Management & Status Updates
   ============================================================ */

const { db } = require('../config/database');
const { generateBookingRef, dbGet, dbRun, dbQuery, paginate, paginatedResponse } = require('../utils/helpers');
const { sendBookingConfirmation, sendAdminBookingAlert, sendStatusUpdate } = require('../utils/emailService');

/* ── Create a new booking ── */
const createBooking = async (req, res, next) => {
  try {
    const { name, phone, email, address, service, booking_date, booking_time, message } = req.body;

    // Validate date is not in the past
    const bookDate = new Date(booking_date);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (bookDate < today) {
      return res.status(400).json({ success: false, message: 'Booking date cannot be in the past.' });
    }

    // Get service details
    const serviceRow = await dbGet(db,
      'SELECT id, name, base_price FROM services WHERE slug = ? OR id = ? AND is_active = 1',
      [service, service]
    );

    const serviceName = serviceRow ? serviceRow.name : service;
    const serviceId   = serviceRow ? serviceRow.id   : null;
    const bookingRef  = generateBookingRef();
    const userId      = req.user ? req.user.id : null;

    // Insert booking
    const result = await dbRun(db, `
      INSERT INTO bookings
        (booking_ref, user_id, name, phone, email, address, service_id, service_name, booking_date, booking_time, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [bookingRef, userId, name, phone, email || null, address, serviceId, serviceName, booking_date, booking_time, message || null]);

    const booking = {
      id: result.id, booking_ref: bookingRef,
      name, phone, email, address, service_name: serviceName,
      booking_date, booking_time, message, status: 'pending'
    };

    // Send emails (non-blocking – don't fail booking if email fails)
    Promise.allSettled([
      sendBookingConfirmation(booking),
      sendAdminBookingAlert(booking)
    ]).catch(() => {}); // silently ignore email errors

    res.status(201).json({
      success: true,
      message: 'Booking created successfully. We will confirm within 30 minutes.',
      booking: {
        id:           result.id,
        booking_ref:  bookingRef,
        service_name: serviceName,
        booking_date,
        booking_time,
        status:       'pending'
      }
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get all bookings (admin only) ── */
const getAllBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, service } = req.query;
    const { pageNum, limitNum, offset } = paginate(page, limit);

    let where = 'WHERE 1=1';
    const params = [];

    if (status)  { where += ' AND b.status = ?';       params.push(status); }
    if (service) { where += ' AND b.service_name LIKE ?'; params.push(`%${service}%`); }

    const countRow = await dbGet(db, `SELECT COUNT(*) as total FROM bookings b ${where}`, params);
    const bookings = await dbQuery(db, `
      SELECT b.*, u.name as user_name, u.email as user_email
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      ${where}
      ORDER BY b.created_at DESC
      LIMIT ? OFFSET ?
    `, [...params, limitNum, offset]);

    res.json({
      success: true,
      ...paginatedResponse(bookings, countRow.total, pageNum, limitNum)
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get single booking by ID ── */
const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await dbGet(db, `
      SELECT b.*, u.name as user_name, u.email as user_email
      FROM bookings b
      LEFT JOIN users u ON b.user_id = u.id
      WHERE b.id = ?
    `, [id]);

    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Customers can only see their own bookings
    if (req.user.role === 'customer' && booking.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    res.json({ success: true, booking });
  } catch (err) {
    next(err);
  }
};

/* ── Get bookings for current user ── */
const getMyBookings = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { pageNum, limitNum, offset } = paginate(page, limit);

    const countRow = await dbGet(db,
      'SELECT COUNT(*) as total FROM bookings WHERE user_id = ?',
      [req.user.id]
    );

    const bookings = await dbQuery(db, `
      SELECT id, booking_ref, service_name, booking_date, booking_time, status, amount, created_at
      FROM bookings WHERE user_id = ?
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `, [req.user.id, limitNum, offset]);

    res.json({
      success: true,
      ...paginatedResponse(bookings, countRow.total, pageNum, limitNum)
    });
  } catch (err) {
    next(err);
  }
};

/* ── Update booking status (admin only) ── */
const updateBookingStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, assigned_to, amount, notes } = req.body;

    const validStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const booking = await dbGet(db, 'SELECT * FROM bookings WHERE id = ?', [id]);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    await dbRun(db, `
      UPDATE bookings
      SET status = ?, assigned_to = ?, amount = ?, notes = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [status, assigned_to || booking.assigned_to, amount || booking.amount, notes || booking.notes, id]);

    // Send status update email to customer
    if (booking.email && status !== booking.status) {
      sendStatusUpdate({ ...booking, status }, status).catch(() => {});
    }

    res.json({ success: true, message: `Booking status updated to '${status}'.` });
  } catch (err) {
    next(err);
  }
};

/* ── Cancel booking (customer or admin) ── */
const cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await dbGet(db, 'SELECT * FROM bookings WHERE id = ?', [id]);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

    // Customer can only cancel their own pending bookings
    if (req.user.role === 'customer') {
      if (booking.user_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'Access denied.' });
      }
      if (!['pending', 'confirmed'].includes(booking.status)) {
        return res.status(400).json({ success: false, message: 'Cannot cancel a booking that is already in progress or completed.' });
      }
    }

    await dbRun(db,
      'UPDATE bookings SET status = ?, updated_at = datetime("now") WHERE id = ?',
      ['cancelled', id]
    );

    res.json({ success: true, message: 'Booking cancelled successfully.' });
  } catch (err) {
    next(err);
  }
};

/* ── Get booking stats (admin only) ── */
const getStats = async (req, res, next) => {
  try {
    const [totals, byStatus, byService, recentBookings] = await Promise.all([
      dbGet(db, `
        SELECT
          COUNT(*) as total_bookings,
          SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status='pending'   THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) as cancelled,
          ROUND(SUM(CASE WHEN status='completed' THEN amount ELSE 0 END), 2) as total_revenue,
          COUNT(DISTINCT user_id) as unique_customers
        FROM bookings
      `),
      dbQuery(db, `
        SELECT status, COUNT(*) as count FROM bookings GROUP BY status
      `),
      dbQuery(db, `
        SELECT service_name, COUNT(*) as count FROM bookings GROUP BY service_name ORDER BY count DESC
      `),
      dbQuery(db, `
        SELECT id, booking_ref, name, service_name, status, created_at
        FROM bookings ORDER BY created_at DESC LIMIT 5
      `)
    ]);

    res.json({
      success: true,
      stats: { ...totals, by_status: byStatus, by_service: byService, recent: recentBookings }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingById,
  getMyBookings,
  updateBookingStatus,
  cancelBooking,
  getStats
};
