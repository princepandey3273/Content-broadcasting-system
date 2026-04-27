const pool = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

async function listTeachers() {
  const [rows] = await pool.execute('SELECT id, name, email, role, created_at FROM users WHERE role = ? ORDER BY name ASC', ['teacher']);
  return rows;
}

async function createTeacher(name, email, passwordHash) {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, "teacher")',
    [name, email, passwordHash]
  );
  return result.insertId;
}

module.exports = { findByEmail, findById, listTeachers, createTeacher };
