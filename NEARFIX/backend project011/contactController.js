/* ============================================================
   controllers/contactController.js
   Contact Form Submissions & Reviews
   ============================================================ */

const { db } = require('../config/database');
const { dbGet, dbRun, dbQuery, paginate, paginatedResponse } = require('../utils/helpers');
const { sendContactNotification } = require('../utils/emailService');

/* ============================================================
   CONTACT MESSAGES
   ============================================================ */

/* ── Submit contact form (public) ── */
const submitContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const result = await dbRun(db,
      'INSERT INTO contacts (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone || null, subject || null, message]
    );

    // Email admin (non-blocking)
    sendContactNotification({ name, email, phone, subject, message }).catch(() => {});

    res.status(201).json({
      success: true,
      message: 'Your message has been received. We\'ll get back to you within 2–4 hours.',
      id: result.id
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get all contacts (admin only) ── */
const getAllContacts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const { pageNum, limitNum, offset } = paginate(page, limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (status) { where += ' AND status = ?'; params.push(status); }

    const countRow = await dbGet(db, `SELECT COUNT(*) as total FROM contacts ${where}`, params);
    const contacts = await dbQuery(db, `
      SELECT * FROM contacts ${where}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `, [...params, limitNum, offset]);

    res.json({
      success: true,
      ...paginatedResponse(contacts, countRow.total, pageNum, limitNum)
    });
  } catch (err) {
    next(err);
  }
};

/* ── Update contact status (admin only) ── */
const updateContactStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await dbRun(db, 'UPDATE contacts SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: 'Contact status updated.' });
  } catch (err) {
    next(err);
  }
};

/* ============================================================
   REVIEWS
   ============================================================ */

/* ── Submit a review (authenticated) ── */
const submitReview = async (req, res, next) => {
  try {
    const { booking_id, rating, review_text, city } = req.body;

    const result = await dbRun(db, `
      INSERT INTO reviews (booking_id, user_id, name, city, rating, review_text)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [booking_id || null, req.user.id, req.user.name, city || null, rating, review_text]);

    res.status(201).json({
      success: true,
      message: 'Thank you for your review! It will appear after moderation.',
      id: result.id
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get approved reviews (public) ── */
const getApprovedReviews = async (req, res, next) => {
  try {
    const { limit = 6 } = req.query;
    const reviews = await dbQuery(db, `
      SELECT id, name, city, rating, review_text, created_at
      FROM reviews WHERE is_approved = 1
      ORDER BY created_at DESC LIMIT ?
    `, [parseInt(limit)]);

    res.json({ success: true, count: reviews.length, reviews });
  } catch (err) {
    next(err);
  }
};

/* ── Get all reviews (admin only) ── */
const getAllReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, approved } = req.query;
    const { pageNum, limitNum, offset } = paginate(page, limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (approved !== undefined) { where += ' AND is_approved = ?'; params.push(parseInt(approved)); }

    const countRow = await dbGet(db, `SELECT COUNT(*) as total FROM reviews ${where}`, params);
    const reviews = await dbQuery(db, `
      SELECT r.*, u.email as user_email
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      ${where}
      ORDER BY r.created_at DESC LIMIT ? OFFSET ?
    `, [...params, limitNum, offset]);

    res.json({
      success: true,
      ...paginatedResponse(reviews, countRow.total, pageNum, limitNum)
    });
  } catch (err) {
    next(err);
  }
};

/* ── Approve / reject review (admin only) ── */
const moderateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;

    await dbRun(db, 'UPDATE reviews SET is_approved = ? WHERE id = ?', [is_approved ? 1 : 0, id]);
    res.json({
      success: true,
      message: `Review ${is_approved ? 'approved' : 'rejected'} successfully.`
    });
  } catch (err) {
    next(err);
  }
};

/* ── Delete review (admin only) ── */
const deleteReview = async (req, res, next) => {
  try {
    await dbRun(db, 'DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitContact, getAllContacts, updateContactStatus,
  submitReview, getApprovedReviews, getAllReviews, moderateReview, deleteReview
};
