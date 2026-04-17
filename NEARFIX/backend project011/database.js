/* ============================================================
   config/database.js
   SQLite database connection & table initialization
   ============================================================ */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(dataDir, 'nearfix.db');

// Create/connect to SQLite database
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  }
  console.log(`✅ SQLite connected: ${DB_PATH}`);
});

// Enable WAL mode for better performance
db.run('PRAGMA journal_mode = WAL;');
db.run('PRAGMA foreign_keys = ON;');

/* ── Initialize all tables ── */
const initDB = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {

      // ── Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          name        TEXT    NOT NULL,
          email       TEXT    UNIQUE NOT NULL,
          phone       TEXT,
          password    TEXT    NOT NULL,
          role        TEXT    DEFAULT 'customer' CHECK(role IN ('customer','admin','professional')),
          is_active   INTEGER DEFAULT 1,
          created_at  TEXT    DEFAULT (datetime('now')),
          updated_at  TEXT    DEFAULT (datetime('now'))
        )
      `, logErr('users'));

      // ── Services Table
      db.run(`
        CREATE TABLE IF NOT EXISTS services (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          name        TEXT    NOT NULL,
          slug        TEXT    UNIQUE NOT NULL,
          description TEXT,
          icon        TEXT,
          base_price  REAL    DEFAULT 0,
          price_unit  TEXT    DEFAULT 'visit',
          is_active   INTEGER DEFAULT 1,
          created_at  TEXT    DEFAULT (datetime('now'))
        )
      `, logErr('services'));

      // ── Bookings Table
      db.run(`
        CREATE TABLE IF NOT EXISTS bookings (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          booking_ref   TEXT    UNIQUE NOT NULL,
          user_id       INTEGER,
          name          TEXT    NOT NULL,
          phone         TEXT    NOT NULL,
          email         TEXT,
          address       TEXT    NOT NULL,
          service_id    INTEGER,
          service_name  TEXT    NOT NULL,
          booking_date  TEXT    NOT NULL,
          booking_time  TEXT    NOT NULL,
          message       TEXT,
          status        TEXT    DEFAULT 'pending'
                        CHECK(status IN ('pending','confirmed','in_progress','completed','cancelled')),
          assigned_to   INTEGER,
          amount        REAL    DEFAULT 0,
          notes         TEXT,
          created_at    TEXT    DEFAULT (datetime('now')),
          updated_at    TEXT    DEFAULT (datetime('now')),
          FOREIGN KEY(user_id)    REFERENCES users(id) ON DELETE SET NULL,
          FOREIGN KEY(service_id) REFERENCES services(id) ON DELETE SET NULL,
          FOREIGN KEY(assigned_to) REFERENCES users(id) ON DELETE SET NULL
        )
      `, logErr('bookings'));

      // ── Contact Messages Table
      db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          name       TEXT NOT NULL,
          email      TEXT NOT NULL,
          phone      TEXT,
          subject    TEXT,
          message    TEXT NOT NULL,
          status     TEXT DEFAULT 'unread' CHECK(status IN ('unread','read','replied')),
          created_at TEXT DEFAULT (datetime('now'))
        )
      `, logErr('contacts'));

      // ── Reviews Table
      db.run(`
        CREATE TABLE IF NOT EXISTS reviews (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          booking_id  INTEGER,
          user_id     INTEGER,
          name        TEXT NOT NULL,
          city        TEXT,
          rating      INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
          review_text TEXT NOT NULL,
          is_approved INTEGER DEFAULT 0,
          created_at  TEXT DEFAULT (datetime('now')),
          FOREIGN KEY(booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
          FOREIGN KEY(user_id)    REFERENCES users(id) ON DELETE SET NULL
        )
      `, logErr('reviews'));

      // ── Seed default services
      db.run(`
        INSERT OR IGNORE INTO services (name, slug, description, icon, base_price, price_unit) VALUES
          ('Electrician',   'electrician', 'Licensed electricians for wiring, repairs and installations', 'fa-bolt',        299, 'visit'),
          ('Plumber',       'plumber',     'Expert plumbing solutions for leaks, pipes and fitting',     'fa-wrench',       249, 'visit'),
          ('AC Repair',     'ac-repair',   'AC servicing, gas refill, installation and maintenance',     'fa-snowflake',    499, 'service'),
          ('Home Cleaning', 'cleaning',    'Deep cleaning, sofa cleaning and bathroom sanitization',     'fa-broom',        799, 'session'),
          ('Painting',      'painting',    'Interior and exterior painting with premium paints',         'fa-paint-roller',   7, 'sq.ft'),
          ('Carpenter',     'carpenter',   'Furniture assembly, custom woodwork and kitchen fittings',   'fa-hammer',       399, 'visit')
      `, logErr('seed services'));

      // ── Seed sample approved reviews
      db.run(`
        INSERT OR IGNORE INTO reviews (id, name, city, rating, review_text, is_approved) VALUES
          (1, 'Rahul Kapoor', 'Jaipur, Rajasthan', 5, 'The electrician arrived on time and fixed a complex wiring issue. Professional, clean, and honest pricing. Absolutely recommended!', 1),
          (2, 'Priya Sharma',  'Delhi NCR',         5, 'Booked AC service through NEAR FIX — the technician was well-equipped and the AC is running like new. Great experience!', 1),
          (3, 'Arjun Mehta',   'Mumbai, Maharashtra',5,'Used NEAR FIX for a full home deep cleaning. The team was thorough and left our apartment spotless. Will book again!', 1)
      `, logErr('seed reviews'));

      console.log('✅ All database tables initialized');
      resolve(db);
    });
  });
};

function logErr(table) {
  return (err) => { if (err && !err.message.includes('already exists')) console.error(`DB [${table}]:`, err.message); };
}

module.exports = { db, initDB };
