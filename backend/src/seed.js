import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { pool, initSchema, waitForDatabase } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function loadCatalogModule() {
  const candidates = [
    path.resolve(__dirname, '../seed-data/data.js'),
    path.resolve(__dirname, '../../src/data.js'),
  ];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error('Could not locate data.js for seeding');
  }
  return import(pathToFileURL(found).href);
}

export async function seedDatabase({ force = false } = {}) {
  const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM colleges');
  if (!force && rows[0].count > 0) {
    console.log(`[seed] Database already seeded (${rows[0].count} colleges). Skipping.`);
    return { skipped: true };
  }

  const { CAMPUS_CATALOG, CURRICULUMS } = await loadCatalogModule();
  const client = await pool.connect();

  let collegeCount = 0;
  let programCount = 0;
  let termCount = 0;
  let subjectCount = 0;

  try {
    await client.query('BEGIN');

    for (const col of CAMPUS_CATALOG) {
      const colRes = await client.query(
        `INSERT INTO colleges (code, name, campus, programs_url)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (code) DO UPDATE
           SET name = EXCLUDED.name,
               campus = EXCLUDED.campus,
               programs_url = EXCLUDED.programs_url
         RETURNING id`,
        [col.code, col.name, col.campus, col.programsUrl || null]
      );
      const collegeId = colRes.rows[0].id;
      collegeCount++;

      for (const prog of col.programs) {
        const curriculumKey = prog.curriculumAlias || prog.name;
        const terms = CURRICULUMS[curriculumKey] || [];
        const status = terms.length > 0 ? 'complete' : 'manual_only';

        const progRes = await client.query(
          `INSERT INTO programs (college_id, name, curriculum_status, prospectus_url)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (college_id, name) DO UPDATE
             SET curriculum_status = EXCLUDED.curriculum_status,
                 prospectus_url = EXCLUDED.prospectus_url
           RETURNING id`,
          [collegeId, prog.name, status, prog.prospectusUrl || null]
        );
        const programId = progRes.rows[0].id;
        programCount++;

        for (let tIdx = 0; tIdx < terms.length; tIdx++) {
          const term = terms[tIdx];
          const termRes = await client.query(
            `INSERT INTO terms (program_id, name, sort_order)
             VALUES ($1, $2, $3)
             ON CONFLICT (program_id, name) DO UPDATE
               SET sort_order = EXCLUDED.sort_order
             RETURNING id`,
            [programId, term.name, tIdx]
          );
          const termId = termRes.rows[0].id;
          termCount++;

          for (let sIdx = 0; sIdx < term.subjects.length; sIdx++) {
            const sub = term.subjects[sIdx];
            await client.query(
              `INSERT INTO subjects (term_id, subject_key, code, title, units, sort_order)
               VALUES ($1, $2, $3, $4, $5, $6)
               ON CONFLICT (term_id, subject_key) DO UPDATE
                 SET code = EXCLUDED.code,
                     title = EXCLUDED.title,
                     units = EXCLUDED.units,
                     sort_order = EXCLUDED.sort_order`,
              [termId, sub.id, sub.code, sub.title, sub.units, sIdx]
            );
            subjectCount++;
          }
        }
      }
    }

    await client.query('COMMIT');
    console.log(
      `[seed] Seeded ${collegeCount} colleges, ${programCount} programs, ${termCount} terms, ${subjectCount} subjects.`
    );
    return { collegeCount, programCount, termCount, subjectCount };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Allow running directly via `npm run seed`
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isDirectRun) {
  waitForDatabase()
    .then(() => initSchema())
    .then(() => seedDatabase({ force: true }))
    .then(() => pool.end())
    .catch((err) => {
      console.error('[seed] Failed:', err);
      process.exit(1);
    });
}
