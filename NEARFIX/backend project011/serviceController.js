/* ============================================================
   controllers/serviceController.js
   Services listing and management
   ============================================================ */

const { db } = require('../config/database');
const { dbGet, dbRun, dbQuery } = require('../utils/helpers');

/* ── Get all active services (public) ── */
const getAllServices = async (req, res, next) => {
  try {
    const services = await dbQuery(db,
      'SELECT * FROM services WHERE is_active = 1 ORDER BY id ASC'
    );
    res.json({ success: true, count: services.length, services });
  } catch (err) {
    next(err);
  }
};

/* ── Get single service by slug or id ── */
const getService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const service = await dbGet(db,
      'SELECT * FROM services WHERE (slug = ? OR id = ?) AND is_active = 1',
      [id, id]
    );
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });
    res.json({ success: true, service });
  } catch (err) {
    next(err);
  }
};

/* ── Create new service (admin only) ── */
const createService = async (req, res, next) => {
  try {
    const { name, slug, description, icon, base_price, price_unit } = req.body;

    const existing = await dbGet(db, 'SELECT id FROM services WHERE slug = ?', [slug]);
    if (existing) return res.status(409).json({ success: false, message: 'Service slug already exists.' });

    const result = await dbRun(db, `
      INSERT INTO services (name, slug, description, icon, base_price, price_unit)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [name, slug, description, icon, base_price || 0, price_unit || 'visit']);

    res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      service_id: result.id
    });
  } catch (err) {
    next(err);
  }
};

/* ── Update service (admin only) ── */
const updateService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, icon, base_price, price_unit, is_active } = req.body;

    const service = await dbGet(db, 'SELECT id FROM services WHERE id = ?', [id]);
    if (!service) return res.status(404).json({ success: false, message: 'Service not found.' });

    await dbRun(db, `
      UPDATE services
      SET name = COALESCE(?, name),
          description = COALESCE(?, description),
          icon = COALESCE(?, icon),
          base_price = COALESCE(?, base_price),
          price_unit = COALESCE(?, price_unit),
          is_active = COALESCE(?, is_active)
      WHERE id = ?
    `, [name, description, icon, base_price, price_unit, is_active, id]);

    res.json({ success: true, message: 'Service updated successfully.' });
  } catch (err) {
    next(err);
  }
};

/* ── Delete service (admin only) ── */
const deleteService = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Soft delete: set is_active to 0
    await dbRun(db, 'UPDATE services SET is_active = 0 WHERE id = ?', [id]);
    res.json({ success: true, message: 'Service deactivated successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllServices, getService, createService, updateService, deleteService };
