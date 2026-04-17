/* ============================================================
   controllers/adminController.js
   Admin-only: User management, dashboard data
   ============================================================ */

const bcrypt  = require('bcryptjs');
const { db }  = require('../config/database');
const { dbGet, dbRun, dbQuery, paginate, paginatedResponse } = require('../utils/helpers');

/* ── Get all users ── */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const { pageNum, limitNum, offset } = paginate(page, limit);

    let where = 'WHERE 1=1';
    const params = [];
    if (role)   { where += ' AND role = ?';              params.push(role); }
    if (search) { where += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }

    const countRow = await dbGet(db, `SELECT COUNT(*) as total FROM users ${where}`, params);
    const users = await dbQuery(db, `
      SELECT id, name, email, phone, role, is_active, created_at
      FROM users ${where}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `, [...params, limitNum, offset]);

    res.json({
      success: true,
      ...paginatedResponse(users, countRow.total, pageNum, limitNum)
    });
  } catch (err) {
    next(err);
  }
};

/* ── Get user by ID ── */
const getUserById = async (req, res, next) => {
  try {
    const user = await dbGet(db,
      'SELECT id, name, email, phone, role, is_active, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

/* ── Create professional/admin user (admin only) ── */
const createUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;

    const existing = await dbGet(db, 'SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered.' });

    const hashed = await bcrypt.hash(password, 12);
    const result = await dbRun(db,
      'INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email.toLowerCase(), phone || null, hashed, role || 'professional']
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user_id: result.id
    });
  } catch (err) {
    next(err);
  }
};

/* ── Toggle user active/inactive ── */
const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await dbGet(db, 'SELECT id, is_active FROM users WHERE id = ?', [id]);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const newStatus = user.is_active ? 0 : 1;
    await dbRun(db, 'UPDATE users SET is_active = ? WHERE id = ?', [newStatus, id]);

    res.json({
      success: true,
      message: `User ${newStatus ? 'activated' : 'deactivated'} successfully.`,
      is_active: newStatus
    });
  } catch (err) {
    next(err);
  }
};

/* ── Update user role ── */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const validRoles = ['customer', 'admin', 'professional'];

    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }

    await dbRun(db, 'UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ success: true, message: 'User role updated.' });
  } catch (err) {
    next(err);
  }
};

/* ── Full dashboard summary ── */
const getDashboard = async (req, res, next) => {
  try {
    const [
      bookingSummary, userSummary, contactSummary,
      reviewSummary, recentBookings, monthlyStats
    ] = await Promise.all([
      dbGet(db, `
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status='pending'     THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status='confirmed'   THEN 1 ELSE 0 END) as confirmed,
          SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) as in_progress,
          SUM(CASE WHEN status='completed'   THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status='cancelled'   THEN 1 ELSE 0 END) as cancelled,
          ROUND(SUM(CASE WHEN status='completed' THEN amount ELSE 0 END), 2) as revenue
        FROM bookings
      `),
      dbGet(db, `
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN role='customer'     THEN 1 ELSE 0 END) as customers,
          SUM(CASE WHEN role='professional' THEN 1 ELSE 0 END) as professionals,
          SUM(CASE WHEN role='admin'        THEN 1 ELSE 0 END) as admins
        FROM users WHERE is_active = 1
      `),
      dbGet(db, `SELECT COUNT(*) as total, SUM(CASE WHEN status='unread' THEN 1 ELSE 0 END) as unread FROM contacts`),
      dbGet(db, `SELECT COUNT(*) as total, SUM(CASE WHEN is_approved=0 THEN 1 ELSE 0 END) as pending_approval FROM reviews`),
      dbQuery(db, `
        SELECT id, booking_ref, name, service_name, booking_date, status, created_at
        FROM bookings ORDER BY created_at DESC LIMIT 8
      `),
      dbQuery(db, `
        SELECT strftime('%Y-%m', created_at) as month,
               COUNT(*) as bookings,
               ROUND(SUM(CASE WHEN status='completed' THEN amount ELSE 0 END), 2) as revenue
        FROM bookings
        WHERE created_at >= date('now', '-6 months')
        GROUP BY month ORDER BY month ASC
      `)
    ]);

    res.json({
      success: true,
      dashboard: {
        bookings:       bookingSummary,
        users:          userSummary,
        contacts:       contactSummary,
        reviews:        reviewSummary,
        recent_bookings: recentBookings,
        monthly_stats:   monthlyStats
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllUsers, getUserById, createUser,
  toggleUserStatus, updateUserRole, getDashboard
};
