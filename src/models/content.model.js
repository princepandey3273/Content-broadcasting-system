const pool = require('../config/db');

async function createContent(data) {
  const [result] = await pool.execute(
    `INSERT INTO contents
      (title, description, subject, file_path, file_type, file_size, uploaded_by, status, start_time, end_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)`,
    [
      data.title,
      data.description || null,
      data.subject.toLowerCase(),
      data.filePath,
      data.fileType,
      data.fileSize,
      data.uploadedBy,
      data.startTime || null,
      data.endTime || null
    ]
  );
  return result.insertId;
}

async function createSchedule(contentId, subject, durationMinutes) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    let [slots] = await connection.execute('SELECT id FROM content_slots WHERE subject = ? FOR UPDATE', [subject]);
    let slotId = slots[0]?.id;
    if (!slotId) {
      const [slotResult] = await connection.execute('INSERT INTO content_slots (subject) VALUES (?)', [subject]);
      slotId = slotResult.insertId;
    }

    const [orderRows] = await connection.execute(
      'SELECT COALESCE(MAX(rotation_order), 0) + 1 AS next_order FROM content_schedules WHERE slot_id = ?',
      [slotId]
    );
    const rotationOrder = orderRows[0].next_order;

    await connection.execute(
      'INSERT INTO content_schedules (content_id, slot_id, rotation_order, duration_minutes) VALUES (?, ?, ?, ?)',
      [contentId, slotId, rotationOrder, Number(durationMinutes || 5)]
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function listByTeacher(teacherId) {
  const [rows] = await pool.execute(
    `SELECT c.*, cs.duration_minutes, cs.rotation_order
     FROM contents c
     LEFT JOIN content_schedules cs ON cs.content_id = c.id
     WHERE c.uploaded_by = ?
     ORDER BY c.created_at DESC`,
    [teacherId]
  );
  return rows;
}

async function listAll(filters = {}) {
  const clauses = [];
  const params = [];

  if (filters.status) {
    clauses.push('c.status = ?');
    params.push(filters.status);
  }
  if (filters.subject) {
    clauses.push('c.subject = ?');
    params.push(filters.subject.toLowerCase());
  }
  if (filters.teacherId) {
    clauses.push('c.uploaded_by = ?');
    params.push(filters.teacherId);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const [rows] = await pool.execute(
    `SELECT c.*, u.name AS teacher_name, p.name AS principal_name, cs.duration_minutes, cs.rotation_order
     FROM contents c
     JOIN users u ON u.id = c.uploaded_by
     LEFT JOIN users p ON p.id = c.approved_by
     LEFT JOIN content_schedules cs ON cs.content_id = c.id
     ${where}
     ORDER BY c.created_at DESC`,
    params
  );
  return rows;
}

async function approve(id, principalId) {
  const [result] = await pool.execute(
    `UPDATE contents
     SET status = 'approved', approved_by = ?, approved_at = UTC_TIMESTAMP(), rejection_reason = NULL
     WHERE id = ? AND status = 'pending'`,
    [principalId, id]
  );
  return result.affectedRows > 0;
}

async function reject(id, principalId, reason) {
  const [result] = await pool.execute(
    `UPDATE contents
     SET status = 'rejected', approved_by = ?, approved_at = UTC_TIMESTAMP(), rejection_reason = ?
     WHERE id = ? AND status = 'pending'`,
    [principalId, reason, id]
  );
  return result.affectedRows > 0;
}

async function liveCandidates(teacherId, subject = null) {
  const params = [teacherId];
  let subjectClause = '';
  if (subject) {
    subjectClause = 'AND c.subject = ?';
    params.push(subject.toLowerCase());
  }

  const [rows] = await pool.execute(
    `SELECT c.*, cs.duration_minutes, cs.rotation_order, s.subject AS slot_subject, u.name AS teacher_name
     FROM contents c
     JOIN users u ON u.id = c.uploaded_by
     JOIN content_schedules cs ON cs.content_id = c.id
     JOIN content_slots s ON s.id = cs.slot_id
     WHERE c.uploaded_by = ?
       AND c.status = 'approved'
       AND c.start_time IS NOT NULL
       AND c.end_time IS NOT NULL
       AND UTC_TIMESTAMP() BETWEEN c.start_time AND c.end_time
       ${subjectClause}
     ORDER BY c.subject ASC, cs.rotation_order ASC, c.created_at ASC`,
    params
  );
  return rows;
}

module.exports = {
  createContent,
  createSchedule,
  listByTeacher,
  listAll,
  approve,
  reject,
  liveCandidates
};
