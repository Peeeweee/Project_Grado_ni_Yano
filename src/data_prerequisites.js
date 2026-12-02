// Official USeP Prerequisites & Co-requisites Graph
// Keys are normalized uppercase subject codes (trimmed, single spaces).

export const SUBJECT_REQUISITES = {
  // Common PE & NSTP
  'PE 122': { prerequisites: ['PE 111'] },
  'PE 213': { prerequisites: ['PE 122'] },
  'PE 224': { prerequisites: ['PE 213'] },
  'NSTP 122': { prerequisites: ['NSTP 111'] },

  // CIC Core & BSCS / BSIT
  'IC 124': { prerequisites: ['IC 111'] },
  'IC 217': { prerequisites: ['IC 124', 'IC 125'] },
  'CS 122': { prerequisites: ['IC 113'] },
  'CS 213': { prerequisites: ['IC 124'] },
  'CS 215': { prerequisites: ['IC 217'] },
  'CS 226': { prerequisites: ['CS 122', 'IC 113'] },
  'CS 227': { prerequisites: ['IC 125'] },
  'CS 228': { prerequisites: ['IC 217'] },
  'CSDS 311': { prerequisites: ['CS 213', 'CS 226'] },
  'CSDS 312': { prerequisites: ['CS 226'] },
  'CSDS 313': { prerequisites: ['CS 213', 'CS 226'] },
  'CSDS 314': { prerequisites: ['CS 226', 'CS 228'] },
  'CS 3110': { prerequisites: ['CS 215', 'IC 113'] },
  'CSDS 325': { prerequisites: ['CSDS 314'] },
  'CSDS 326': { prerequisites: ['CSDS 311'] },
  'CSDS 327': { prerequisites: ['CSDS 312'] },
  'CS 3211': { prerequisites: ['CSDS 312'] },
  'THESIS 400': { prerequisites: ['CS 3211'] },
  'IT 213': { prerequisites: ['IC 124'] },
  'IT 226': { prerequisites: ['IC 217', 'IT 213'] },
  'IT 227': { prerequisites: ['IT 213'] },
  'IT 228': { prerequisites: ['IT 212', 'IT 213'] },
  'IT 319': { prerequisites: ['IT 228'] },
  'ITIS 311': { prerequisites: ['IT 214', 'IT 225'] },
  'ITIS 314': { prerequisites: ['IT 214'] },
  'ITIS 325': { prerequisites: ['IT 225', 'ITIS 311'] },
  'ITIS 326': { prerequisites: ['ITIS 311', 'ITIS 314'] },
  'ITIS 327': { prerequisites: ['ITIS 314'] },
  'IT 3210': { prerequisites: ['IT 319'] },
  'ITCP 400': { prerequisites: ['IT 3210'] },

  // CIC BLIS (Official Prospectus)
  'LIS 122': { prerequisites: ['LIS 111'] },
  'LIS 123': { prerequisites: ['LIS 111'] },
  'LICT 122': { prerequisites: ['LICT 111'] },
  'LIS 214': { prerequisites: ['LIS 123'] },
  'LIS 215': { prerequisites: ['LIS 122', 'LIS 123'] },
  'LIS 216': { prerequisites: ['LIS 122'] },
  'LICT 213': { prerequisites: ['LICT 122'] },
  'LIS 227': { prerequisites: ['LIS 214'] },
  'LIS 228': { prerequisites: ['LIS 215'] },
  'LIS 229': { prerequisites: ['LIS 216'] },
  'LICT 224': { prerequisites: ['LICT 213'] },
  'LIS 3110': { prerequisites: ['LIS 228'] },
  'LIS 3111': { prerequisites: ['LIS 227', 'LIS 228'] },
  'LST 316': { prerequisites: ['LIS 227'] },
  'LICT 315': { prerequisites: ['LICT 224'] },
  'LIS 3212': { prerequisites: ['LIS 3111'] },
  'LICT 326': { prerequisites: ['LICT 315'] },
  'LIS 400': { prerequisites: ['LIS 3213'] },

  // COE Engineering Common & Major Tracks
  'MATH 121': { prerequisites: ['MATH 111'] },
  'MATH 211': { prerequisites: ['MATH 121'] },
  'MATH 212': { prerequisites: ['MATH 111'] },
  'MATH 311': { prerequisites: ['MATH 211'] },
  'NAT SCI 2': { prerequisites: ['MATH 111'] },
  'BES 102': { prerequisites: ['BES 101'] },
  'BES 115': { prerequisites: ['MATH 121', 'NAT SCI 2'] },
  'BES 105': { prerequisites: ['BES 115'] },
  'CEC 221F': { corequisites: ['CEC 221'] },
  'CEC 311': { prerequisites: ['BES 105'] },
  'CEC 313': { prerequisites: ['BES 105', 'NAT SCI 3'], corequisites: ['CEC 313L'] },
  'CEC 313L': { corequisites: ['CEC 313'] },
  'CEC 315': { prerequisites: ['BES 115'], corequisites: ['CEC 315L'] },
  'CEC 315L': { corequisites: ['CEC 315'] },
  'CEC 322': { prerequisites: ['BES 105'], corequisites: ['CEC 322L'] },
  'CEC 322L': { corequisites: ['CEC 322'] },
  'CEC 323': { prerequisites: ['CEC 311'] },
  'CEC 324': { prerequisites: ['CEC 311'] },
  'CEC 325': { prerequisites: ['CEC 315'] },
  'CEC 400': { prerequisites: ['BES 107'] },
  'EE 211': { prerequisites: ['MATH 121', 'NAT SCI 2'], corequisites: ['EE 211L'] },
  'EE 211L': { corequisites: ['EE 211'] },
  'EE 221': { prerequisites: ['EE 211'], corequisites: ['EE 221L'] },
  'EE 221L': { corequisites: ['EE 221'] },
  'EE 311': { prerequisites: ['EE 221'], corequisites: ['EE 311L'] },
  'EE 311L': { corequisites: ['EE 311'] },
  'EE 321': { prerequisites: ['EE 311'], corequisites: ['EE 321L'] },
  'EE 321L': { corequisites: ['EE 321'] },
  'EE 411': { prerequisites: ['EE 321'], corequisites: ['EE 411L'] },
  'EE 411L': { corequisites: ['EE 411'] },
  'ECE 211': { prerequisites: ['NAT SCI 2'], corequisites: ['ECE 211L'] },
  'ECE 211L': { corequisites: ['ECE 211'] },
  'ECE 221': { prerequisites: ['ECE 211'], corequisites: ['ECE 221L'] },
  'ECE 221L': { corequisites: ['ECE 221'] },
  'ECE 222': { prerequisites: ['ECE 211'], corequisites: ['ECE 222L'] },
  'ECE 222L': { corequisites: ['ECE 222'] },
  'ECE 311': { prerequisites: ['ECE 221'], corequisites: ['ECE 311L'] },
  'ECE 313': { prerequisites: ['ECE 222'], corequisites: ['ECE 313L'] },
  'ECE 321': { prerequisites: ['ECE 313'], corequisites: ['ECE 321L'] },
  'ECE 322': { prerequisites: ['ECE 315'], corequisites: ['ECE 322L'] },
  'ECE 322L': { corequisites: ['ECE 322'] },

  // CAS Biology, Statistics, Math
  'BIO 121': { prerequisites: ['BIO 111', 'BIO 112'] },
  'BIO 122': { prerequisites: ['BIO 111', 'BIO 112'] },
  'BIO 211': { prerequisites: ['BIO 111', 'BIO 112'] },
  'BIO 212': { prerequisites: ['BIO 121'] },
  'BIO 221': { prerequisites: ['BIO 123'] },
  'BIO 222': { prerequisites: ['BIO 122'] },
  'BIO 311': { prerequisites: ['BIO 122', 'BIO 221'] },
  'BIO 312': { prerequisites: ['BIO 112', 'BIO 121'] },
  'PLTBIO 312': { prerequisites: ['BIO 111', 'BIO 121'] },
  'BIO 411': { prerequisites: ['BIO 221'] },
  'BIO 321': { prerequisites: ['BIO 311'] },
  'ANBIO 322': { prerequisites: ['BIO 312'] },
  'PLTBIO 322': { prerequisites: ['PLTBIO 312'] },
  'ANBIO 412': { prerequisites: ['BIO 312'] },
  'ANBIO 413': { prerequisites: ['BIO 222'] },
  'PLTBIO 412': { prerequisites: ['PLTBIO 322'] },
  'PLTBIO 413': { prerequisites: ['PLTBIO 322'] },
  'BIO 414': { prerequisites: ['BIO 212'] },
  'BIO 421': { prerequisites: ['BIO 414'] },
  'BIO 422': { prerequisites: ['BIO 122', 'BIO 414'] },
  'ANBIO 423': { prerequisites: ['BIO 411', 'ANBIO 412'] },
  'PLTBIO 423': { prerequisites: ['BIO 411', 'PLTBIO 312'] },
  'STAT 221': { prerequisites: ['MATH 121'] },
  'STAT 311': { prerequisites: ['STAT 221'] },
  'STAT 321': { prerequisites: ['STAT 311'] },
  'STAT 322': { prerequisites: ['STAT 311'] },
  'STAT 411': { prerequisites: ['STAT 322'] },
  'STAT 412': { prerequisites: ['STAT 322'] },
  'STAT 413': { prerequisites: ['STAT 311', 'STAT 322'] },
  'STAT 421': { prerequisites: ['STAT 322'] },

  // CBA / Malabog BS Entrepreneurship (Official Prospectus)
  'ENT 122': { prerequisites: ['ENT 111'] },
  'ENT 211': { prerequisites: ['ENT 122'] },
  'ENT 213': { prerequisites: ['ENT 122'] },
  'ENT 221': { prerequisites: ['ENT 212'] },
  'ENT 222': { prerequisites: ['ENT 122'] },
  'ENT 223': { prerequisites: ['ENT 212'] },
  'ENT 224': { prerequisites: ['ENT 122'] },
  'ENT 225': { prerequisites: ['ENT 213'] },
  'TRACK 311': { prerequisites: ['ENT 221'] },
  'ENT 312': { prerequisites: ['ENT 223'] },
  'ENT 313': { prerequisites: ['ENT 225'] },
  'ENT 314': { prerequisites: ['ENT 222'] },
  'ENT 315': { prerequisites: ['ENT 221'] },
  'ENT 317': { prerequisites: ['ENT 223'] },
  'ENT 321': { prerequisites: ['ENT 312'] },
  'ENT 322': { prerequisites: ['ENT 221', 'ENT 312'] },
  'ENT 323': { prerequisites: ['ENT 317'] },
  'ENT 325': { prerequisites: ['ENT 317'] },
  'TRACK 326': { prerequisites: ['ENT 213'] },
  'ENT 400': { prerequisites: ['ENT 321', 'ENT 322'] },
  'TRACK 414': { prerequisites: ['ENT 213'] },
  'TRACK 415': { prerequisites: ['ENT 221'] },
  'ENT 416': { prerequisites: ['ENT 325'] },

  // CDM / Malabog BS Agricultural Business (Official Prospectus)
  'AGB 121': { prerequisites: ['AGB 111'] },
  'CROP SCI 122': { prerequisites: ['CROP SCI 111'] },
  'ANI SCI 122': { prerequisites: ['ANI SCI 111'] },
  'AGB 122': { prerequisites: ['AGB 112'] },
  'CROP PROT 211': { prerequisites: ['CROP SCI 122'] },
  'AGB 211': { prerequisites: ['AGB 112'] },
  'AGB 212': { prerequisites: ['AGB 121'] },
  'CROP PROT 222': { prerequisites: ['CROP PROT 211'] },
  'AGB 222': { prerequisites: ['AGB 212'] },
  'AGB 223': { prerequisites: ['AGB 111'] },
  'AGB 311': { prerequisites: ['AGB 211'] },
  'AGB 312': { prerequisites: ['AGB 211', 'AGB 222'] },
  'AG EXT 211': { prerequisites: ['CROP SCI 122', 'ANI SCI 122'] },
  'AGB 313': { prerequisites: ['AGB 223'] },
  'AGB 321': { prerequisites: ['AGB 221'] },
  'AGB 322': { prerequisites: ['AGB 112'] },
  'AGB 323': { prerequisites: ['AGB 112', 'AGB 222'] },
  'AGB 324': { prerequisites: ['AGB 112', 'AGB 121'] },
  'AGB 325': { prerequisites: ['AGB 213'] },
  'AGB 411': { prerequisites: ['AGB 213', 'GE 112'] },
  'AGB 412': { prerequisites: ['AGB 324'] },
  'AGB 413': { prerequisites: ['AGB 222'] },
  'AGB 414': { prerequisites: ['AGB 112'] },
  'AGB 400': { prerequisites: ['AGB 321'] },
  'AGB 422': { prerequisites: ['AGB 112', 'AGB 322'] },
  'AGB 423': { prerequisites: ['AGB 112', 'AG ENG 313'] },

  // CT BS Industrial Technology - Automotive (Official Prospectus)
  'CS 11': { prerequisites: ['CS 10'] },
  'ID 2': { prerequisites: ['ID 1'] },
  'AT 121': { prerequisites: ['AT 112'] },
  'AT 122': { prerequisites: ['AT 111', 'AT 112'] },
  'AST 212': { prerequisites: ['AST 111'] },
  'IT 211': { prerequisites: ['AST 122'] },
  'AT 211': { prerequisites: ['AT 121', 'AT 122'] },
  'AT 212': { prerequisites: ['AT 121', 'AT 122'] },
  'AST 221': { prerequisites: ['AST 213'] },
  'IT 221': { prerequisites: ['IT 211'] },
  'IT 222': { prerequisites: ['AST 214'] },
  'AT 221': { prerequisites: ['AT 212'] },
  'AT 222': { prerequisites: ['AT 211', 'AT 212'] },
  'AT 311': { prerequisites: ['AT 221', 'AT 222'] },
  'AT 312': { prerequisites: ['AT 222'] },
  'IT 321': { prerequisites: ['IT 312'] },
  'IT 322': { prerequisites: ['IT 312'] },
  'IT 323': { prerequisites: ['IT 312', 'IT 313'] },
  'AT 321': { prerequisites: ['AT 311', 'AT 312'] },
  'AT 322': { prerequisites: ['AT 311', 'AT 312'] },
  'AT 323': { prerequisites: ['AT 311', 'AT 312'] },
  'TECHRES 400': { prerequisites: ['IT 311', 'IT 314'] },
  'OJT 2': { prerequisites: ['OJT 1'] },
};

export function normalizeCode(code) {
  return String(code || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
}

export function getSubjectRequisites(code) {
  const entry = SUBJECT_REQUISITES[normalizeCode(code)];
  return {
    prerequisites: entry?.prerequisites || [],
    corequisites: entry?.corequisites || [],
  };
}

/**
 * Given a list of dropped or failed subject codes in the current term,
 * returns all downstream subjects in the curriculum that depend on them
 * (directly or through a prerequisite chain).
 */
export function getAffectedSubjects(flaggedCodes, allTerms) {
  const initialSet = new Set(flaggedCodes.map(normalizeCode).filter(Boolean));
  if (initialSet.size === 0 || !Array.isArray(allTerms)) return [];

  const affected = [];
  const blockedSet = new Set(initialSet);
  const seenKeys = new Set();

  // Two passes to catch both direct dependents and chained dependents
  for (let pass = 0; pass < 2; pass++) {
    for (const term of allTerms) {
      for (const sub of term.subjects || []) {
        const norm = normalizeCode(sub.code);
        const key = `${term.name}::${sub.id}`;
        if (seenKeys.has(key) || initialSet.has(norm)) continue;

        const { prerequisites, corequisites } = getSubjectRequisites(sub.code);
        const hitPre = prerequisites.filter((req) => blockedSet.has(req));
        const hitCo = corequisites.filter((req) => initialSet.has(req));

        if (hitPre.length > 0 || hitCo.length > 0) {
          seenKeys.add(key);
          blockedSet.add(norm);
          affected.push({
            termName: term.name,
            code: sub.code,
            title: sub.title,
            blockedBy: [...hitPre, ...hitCo],
            relation: hitCo.length > 0 && hitPre.length === 0 ? 'Co-requisite' : 'Prerequisite',
          });
        }
      }
    }
  }

  return affected;
}

/**
 * Determines the semester offering type of a term ('1st' | '2nd' | 'off').
 * Used to enforce USeP's semester-offering rule (1st Sem subjects are only offered
 * in 1st Sem, 2nd Sem subjects only in 2nd Sem).
 */
export function getTermSemester(termName) {
  const name = String(termName || '');
  if (/1st\s+sem|semester\s*1\b/i.test(name)) return '1st';
  if (/2nd\s+sem|semester\s*2\b/i.test(name)) return '2nd';
  return 'off';
}

/**
 * Determines the academic year level (1..4) of a curriculum term.
 * Handles explicit year names, Off Semester 1/2/3, and Summer terms.
 */
export function getTermYearLevel(termName, termIndex = 0, allTerms = []) {
  const name = String(termName || '');
  if (/first\s+year|off\s+semester\s*1\b/i.test(name)) return 1;
  if (/second\s+year|off\s+semester\s*2\b/i.test(name)) return 2;
  if (/third\s+year|off\s+semester\s*3\b/i.test(name)) return 3;
  if (/fourth\s+year/i.test(name)) return 4;

  // For Summer / Off Semester without an explicit year label, inherit from nearest preceding term
  if (Array.isArray(allTerms) && termIndex > 0) {
    for (let i = termIndex - 1; i >= 0; i--) {
      const prevName = String(allTerms[i]?.name || '');
      if (/first\s+year|off\s+semester\s*1\b/i.test(prevName)) return 1;
      if (/second\s+year|off\s+semester\s*2\b/i.test(prevName)) return 2;
      if (/third\s+year|off\s+semester\s*3\b/i.test(prevName)) return 3;
      if (/fourth\s+year/i.test(prevName)) return 4;
    }
  }

  return Math.floor(termIndex / 2) + 1;
}

/**
 * Returns true if a subject is a General Education Elective (EGE),
 * which USeP allows students to advance even from higher year levels.
 */
export function isEgeSubject(sub) {
  const norm = normalizeCode(sub?.code);
  const title = String(sub?.title || '');
  return /^EGE\b/i.test(norm) || /general\s+education\s+elective/i.test(title);
}

/**
 * Returns true for terminal/fieldwork subjects (Practicum, OJT, Internship,
 * Apprenticeship, Thesis, Capstone) that cannot be used as irregular replacements.
 */
export function isCapstoneOrPracticum(sub) {
  const text = `${sub?.code || ''} ${sub?.title || ''}`;
  return /\b(practicum|ojt|on[- ]the[- ]job|internship|apprenticeship|thesis|capstone|library\s+practice)\b/i.test(
    text
  );
}

/**
 * Computes eligible replacement subjects an irregular student can add from
 * upcoming semesters in their curriculum, following USeP rules:
 * - Subjects from earlier semesters (< currentTermIndex) are treated as completed.
 * - Subjects dropped (DRP) or failed (5.00) in the current term cannot satisfy prerequisites.
 * - Students cannot add subjects from higher year levels EXCEPT General Education Electives (EGE).
 * - Within the same year level (or for higher-year EGE subjects), all prerequisites/co-requisites
 *   must be met.
 */
export function getReplacementSubjects({
  allTerms,
  currentTermIndex,
  currentSubjects = [],
  flaggedCodes = [],
}) {
  if (!Array.isArray(allTerms) || allTerms.length <= 1) {
    return { eligible: [], unavailable: [] };
  }

  const flaggedSet = new Set(flaggedCodes.map(normalizeCode).filter(Boolean));
  const currentSet = new Set(currentSubjects.map((s) => normalizeCode(s.code)));
  const currentYear = getTermYearLevel(
    allTerms[currentTermIndex]?.name,
    currentTermIndex,
    allTerms
  );
  const currentSem = getTermSemester(allTerms[currentTermIndex]?.name);

  // Treat subjects from earlier semesters as completed (unless flagged)
  const completedSet = new Set();
  allTerms.forEach((term, idx) => {
    if (idx < currentTermIndex) {
      (term.subjects || []).forEach((sub) => {
        const norm = normalizeCode(sub.code);
        if (!flaggedSet.has(norm)) completedSet.add(norm);
      });
    }
  });

  const eligible = [];
  const unavailable = [];
  const seenCodes = new Set();

  allTerms.forEach((term, idx) => {
    // Earlier terms (< currentTermIndex) are already completed; only suggest upcoming terms
    if (idx <= currentTermIndex) return;
    const termYear = getTermYearLevel(term.name, idx, allTerms);
    const termSem = getTermSemester(term.name);
    const isHigherYear = termYear > currentYear;

    // USeP semester-offering rule: 1st Sem students only see 1st Sem offerings,
    // 2nd Sem students only see 2nd Sem offerings, and Off/Summer terms never pull regular sem majors
    const semMismatch =
      (currentSem !== 'off' && termSem !== currentSem) ||
      (currentSem === 'off' && termSem !== 'off');

    (term.subjects || []).forEach((sub) => {
      const norm = normalizeCode(sub.code);
      if (currentSet.has(norm) || seenCodes.has(norm)) return;
      seenCodes.add(norm);

      const isEge = isEgeSubject(sub);

      // Terminal/fieldwork courses (Practicum, OJT, Thesis, Capstone) are never replacement electives
      if (isCapstoneOrPracticum(sub)) {
        unavailable.push({
          ...sub,
          fromTerm: term.name,
          missing: ['Practicum/Thesis standing required'],
        });
        return;
      }

      if (semMismatch) {
        unavailable.push({
          ...sub,
          fromTerm: term.name,
          missing: [`Offered in ${termSem === '1st' ? '1st Semester' : termSem === '2nd' ? '2nd Semester' : 'Summer / Off Semester'}`],
        });
        return;
      }

      // USeP rule: higher-year subjects cannot be added unless they are EGE
      if (isHigherYear && !isEge) {
        unavailable.push({
          ...sub,
          fromTerm: term.name,
          missing: [`Year ${termYear} standing required`],
        });
        return;
      }

      const { prerequisites, corequisites } = getSubjectRequisites(sub.code);
      const missingPre = prerequisites.filter((req) => !completedSet.has(req) || flaggedSet.has(req));
      const missingCo = corequisites.filter(
        (req) => !completedSet.has(req) && !currentSet.has(req)
      );

      if (missingPre.length === 0 && missingCo.length === 0) {
        eligible.push({
          ...sub,
          fromTerm: term.name,
          tag: isEge
            ? 'EGE Elective'
            : prerequisites.length === 0
              ? 'No Pre-req'
              : 'Pre-req Met',
        });
      } else {
        unavailable.push({
          ...sub,
          fromTerm: term.name,
          missing: [...missingPre, ...missingCo],
        });
      }
    });
  });

  return { eligible, unavailable };
}

/**
 * Looks up full course metadata across all curriculum terms for the Course Info Card.
 * Returns code, title, units, termName, prerequisites, corequisites, and downstream dependents.
 */
export function getCourseDetails(code, allTerms = [], fallbackSubject = null) {
  const norm = normalizeCode(code);
  if (!norm) return null;

  const subjectIndex = new Map();
  if (Array.isArray(allTerms)) {
    allTerms.forEach((term, termIdx) => {
      (term.subjects || []).forEach((sub) => {
        const key = normalizeCode(sub.code);
        if (key && !subjectIndex.has(key)) {
          subjectIndex.set(key, {
            ...sub,
            termName: term.name,
            termIndex: termIdx,
          });
        }
      });
    });
  }

  const found = subjectIndex.get(norm);
  const { prerequisites, corequisites } = getSubjectRequisites(norm);

  const enrichReq = (reqCode) => {
    const reqNorm = normalizeCode(reqCode);
    const match = subjectIndex.get(reqNorm);
    return {
      code: match?.code || reqCode,
      title: match?.title || null,
      units: match?.units ?? null,
      termName: match?.termName || null,
    };
  };

  const dependents = [];
  const seenDependents = new Set();
  if (Array.isArray(allTerms)) {
    allTerms.forEach((term) => {
      (term.subjects || []).forEach((sub) => {
        const subNorm = normalizeCode(sub.code);
        if (!subNorm || subNorm === norm || seenDependents.has(subNorm)) return;
        const reqs = getSubjectRequisites(sub.code);
        const isPre = reqs.prerequisites.some((r) => normalizeCode(r) === norm);
        const isCo = reqs.corequisites.some((r) => normalizeCode(r) === norm);
        if (isPre || isCo) {
          seenDependents.add(subNorm);
          dependents.push({
            code: sub.code,
            title: sub.title,
            units: sub.units,
            termName: term.name,
            relation: isCo && !isPre ? 'Co-requisite' : 'Prerequisite',
          });
        }
      });
    });
  }

  return {
    code: found?.code || fallbackSubject?.code || code,
    title: found?.title || fallbackSubject?.title || 'Course details not in current prospectus',
    units: fallbackSubject?.units ?? found?.units ?? null,
    termName: found?.termName || fallbackSubject?.fromTerm || null,
    termIndex: found?.termIndex ?? -1,
    prerequisites: prerequisites.map(enrichReq),
    corequisites: corequisites.map(enrichReq),
    dependents,
  };
}

