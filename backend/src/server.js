import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { pool, initSchema, waitForDatabase } from './db.js';
import { seedDatabase } from './seed.js';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('combined'));

function requireAdmin(req, res, next) {
  if (!ADMIN_API_KEY) {
    return res.status(503).json({ error: 'Admin API key is not configured on this server.' });
  }
  const provided = req.headers['x-admin-key'];
  if (!provided || provided !== ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid x-admin-key.' });
  }
  return next();
}

// Health check (used by Docker HEALTHCHECK & ICE 415 remote-access testing)
app.get('/api/health', async (_req, res) => {
  try {
    const [{ rows: stats }] = await Promise.all([
      pool.query(`
        SELECT
          (SELECT COUNT(*)::int FROM colleges) AS colleges,
          (SELECT COUNT(*)::int FROM programs) AS programs,
          (SELECT COUNT(*)::int FROM subjects) AS subjects,
          (SELECT COUNT(*)::int FROM gwa_records) AS records
      `),
    ]);
    res.json({
      status: 'ok',
      service: 'grado-ni-yano-backend',
      database: 'connected',
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
      stats: stats[0],
    });
  } catch (err) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      error: err.message,
    });
  }
});

// List all USeP colleges across all 4 campuses with nested programs
app.get('/api/colleges', async (_req, res) => {
  try {
    const { rows: colleges } = await pool.query(
      `SELECT id, code, name, campus, programs_url
       FROM colleges
       ORDER BY id ASC`
    );
    const { rows: programs } = await pool.query(
      `SELECT id, college_id, name, curriculum_status, prospectus_url
       FROM programs
       ORDER BY id ASC`
    );

    const programsByCollege = new Map();
    for (const p of programs) {
      if (!programsByCollege.has(p.college_id)) programsByCollege.set(p.college_id, []);
      programsByCollege.get(p.college_id).push({
        id: p.id,
        name: p.name,
        curriculumStatus: p.curriculum_status,
        prospectusUrl: p.prospectus_url,
      });
    }

    const payload = colleges.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      campus: c.campus,
      programsUrl: c.programs_url,
      programs: programsByCollege.get(c.id) || [],
    }));

    res.json({ colleges: payload });
  } catch (err) {
    console.error('[GET /api/colleges]', err);
    res.status(500).json({ error: 'Failed to load colleges.' });
  }
});

// Get full curriculum (terms + subjects) for a program
app.get('/api/programs/:id/curriculum', async (req, res) => {
  const programId = Number(req.params.id);
  if (!Number.isInteger(programId) || programId <= 0) {
    return res.status(400).json({ error: 'Invalid program ID.' });
  }

  try {
    const { rows: progRows } = await pool.query(
      `SELECT p.id, p.name, p.curriculum_status, p.prospectus_url,
              c.name AS college_name, c.campus
       FROM programs p
       JOIN colleges c ON c.id = p.college_id
       WHERE p.id = $1`,
      [programId]
    );
    if (progRows.length === 0) {
      return res.status(404).json({ error: 'Program not found.' });
    }

    const { rows: termRows } = await pool.query(
      `SELECT id, name, sort_order
       FROM terms
       WHERE program_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [programId]
    );

    const termIds = termRows.map((t) => t.id);
    let subjectRows = [];
    if (termIds.length > 0) {
      const subRes = await pool.query(
        `SELECT id, term_id, subject_key, code, title, units::float AS units, sort_order
         FROM subjects
         WHERE term_id = ANY($1::int[])
         ORDER BY sort_order ASC, id ASC`,
        [termIds]
      );
      subjectRows = subRes.rows;
    }

    const subjectsByTerm = new Map();
    for (const s of subjectRows) {
      if (!subjectsByTerm.has(s.term_id)) subjectsByTerm.set(s.term_id, []);
      subjectsByTerm.get(s.term_id).push({
        id: s.subject_key,
        dbId: s.id,
        code: s.code,
        title: s.title,
        units: Number(s.units),
      });
    }

    const terms = termRows.map((t) => ({
      id: t.id,
      name: t.name,
      subjects: subjectsByTerm.get(t.id) || [],
    }));

    return res.json({
      program: {
        id: progRows[0].id,
        name: progRows[0].name,
        collegeName: progRows[0].college_name,
        campus: progRows[0].campus,
        curriculumStatus: progRows[0].curriculum_status,
        prospectusUrl: progRows[0].prospectus_url,
      },
      terms,
    });
  } catch (err) {
    console.error('[GET /api/programs/:id/curriculum]', err);
    return res.status(500).json({ error: 'Failed to load curriculum.' });
  }
});

// List saved GWA calculation records
app.get('/api/records', async (req, res) => {
  try {
    const studentName = (req.query.studentName || '').toString().trim();
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const recRes = studentName
      ? await pool.query(
          `SELECT id, student_name, campus, college_name, program_name, term_name,
                  gwa::float AS gwa, total_units::float AS total_units,
                  total_weighted_points::float AS total_weighted_points,
                  remarks, honor_status, created_at
           FROM gwa_records
           WHERE LOWER(student_name) = LOWER($1)
           ORDER BY created_at DESC
           LIMIT $2`,
          [studentName, limit]
        )
      : await pool.query(
          `SELECT id, student_name, campus, college_name, program_name, term_name,
                  gwa::float AS gwa, total_units::float AS total_units,
                  total_weighted_points::float AS total_weighted_points,
                  remarks, honor_status, created_at
           FROM gwa_records
           ORDER BY created_at DESC
           LIMIT $1`,
          [limit]
        );

    res.json({ records: recRes.rows });
  } catch (err) {
    console.error('[GET /api/records]', err);
    res.status(500).json({ error: 'Failed to load saved GWA records.' });
  }
});

// Save a computed GWA record to PostgreSQL
app.post('/api/records', async (req, res) => {
  const {
    studentName,
    firstName,
    middleName,
    lastName,
    campus,
    collegeName,
    programName,
    termName,
    gwa,
    totalUnits,
    totalWeightedPoints,
    remarks,
    honorStatus,
    items = [],
  } = req.body || {};

  if (typeof gwa !== 'number' || isNaN(gwa) || gwa <= 0) {
    return res.status(400).json({ error: 'Valid numeric gwa is required.' });
  }

  const composedName =
    (studentName || [firstName, middleName, lastName].filter(Boolean).join(' ') || 'Anonymous USePian').trim();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const insertRec = await client.query(
      `INSERT INTO gwa_records
         (student_name, first_name, middle_name, last_name, campus, college_name, program_name, term_name,
          gwa, total_units, total_weighted_points, remarks, honor_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING id, student_name, first_name, middle_name, last_name, campus, college_name, program_name, term_name,
                 gwa::float AS gwa, total_units::float AS total_units,
                 total_weighted_points::float AS total_weighted_points,
                 remarks, honor_status, created_at`,
      [
        composedName,
        firstName ? String(firstName).trim() : null,
        middleName ? String(middleName).trim() : null,
        lastName ? String(lastName).trim() : null,
        campus || null,
        collegeName || null,
        programName || null,
        termName || null,
        gwa,
        Number(totalUnits) || 0,
        Number(totalWeightedPoints) || 0,
        remarks || (gwa <= 3.0 ? 'PASSED' : 'FAILED'),
        honorStatus || null,
      ]
    );

    const record = insertRec.rows[0];
    for (const item of Array.isArray(items) ? items : []) {
      await client.query(
        `INSERT INTO gwa_record_items
           (record_id, subject_code, subject_title, units, grade, weighted_points)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          record.id,
          String(item.code || ''),
          item.title ? String(item.title) : null,
          Number(item.unit) || 0,
          String(item.grade ?? ''),
          Number(item.product) || 0,
        ]
      );
    }

    await client.query('COMMIT');
    return res.status(201).json({ record });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[POST /api/records]', err);
    return res.status(500).json({ error: 'Failed to save GWA record.' });
  } finally {
    client.release();
  }
});

// Delete a saved GWA record
app.delete('/api/records/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid record ID.' });
  }

  try {
    const result = await pool.query('DELETE FROM gwa_records WHERE id = $1 RETURNING id', [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Record not found.' });
    }
    return res.json({ deletedId: id });
  } catch (err) {
    console.error('[DELETE /api/records/:id]', err);
    return res.status(500).json({ error: 'Failed to delete record.' });
  }
});

// Admin endpoint: add or update a subject in any program/term without redeploying
app.post('/api/admin/subjects', requireAdmin, async (req, res) => {
  const { programId, termName, code, title, units = 3 } = req.body || {};
  if (!programId || !termName || !code || !title) {
    return res.status(400).json({ error: 'programId, termName, code, and title are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const termRes = await client.query(
      `INSERT INTO terms (program_id, name, sort_order)
       VALUES ($1, $2, COALESCE((SELECT MAX(sort_order) + 1 FROM terms WHERE program_id = $1), 0))
       ON CONFLICT (program_id, name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [Number(programId), termName.trim()]
    );
    const termId = termRes.rows[0].id;
    const subjectKey = `${code.trim()}_${Date.now()}`;

    const subRes = await client.query(
      `INSERT INTO subjects (term_id, subject_key, code, title, units)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, subject_key, code, title, units::float AS units`,
      [termId, subjectKey, code.trim(), title.trim(), Number(units) || 3]
    );

    await client.query(
      `UPDATE programs SET curriculum_status = 'complete' WHERE id = $1`,
      [Number(programId)]
    );

    await client.query('COMMIT');
    return res.status(201).json({ subject: subRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[POST /api/admin/subjects]', err);
    return res.status(500).json({ error: 'Failed to add subject.' });
  } finally {
    client.release();
  }
});

async function start() {
  await waitForDatabase();
  await initSchema();
  await seedDatabase();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[grado-ni-yano-backend] Listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[startup] Fatal error:', err);
  process.exit(1);
});
