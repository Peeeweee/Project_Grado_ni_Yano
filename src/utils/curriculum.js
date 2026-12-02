import { CURRICULUMS } from '../data.js';

export const DEFAULT_COLLEGE = 'College of Information and Computing';
export const DEFAULT_COURSE = 'BS in Computer Science (Specialization: Data Science)';
export const MANUAL_COURSE = 'Custom (Manual Input)';

export const GRADE_OPTIONS = [
  '1.00',
  '1.25',
  '1.50',
  '1.75',
  '2.00',
  '2.25',
  '2.50',
  '2.75',
  '3.00',
  '5.00',
  'INC',
];

/**
 * Returns a fresh deep clone of the curriculum for a given course so
 * edits/additions/deletions never mutate shared CURRICULUMS or GE_COMMONS objects.
 */
export function cloneCurriculum(courseName) {
  const source = CURRICULUMS[courseName] || CURRICULUMS[DEFAULT_COURSE];
  return source.map((term) => ({
    ...term,
    subjects: term.subjects.map((sub) => ({ ...sub })),
  }));
}

/**
 * Builds a subjectId -> units map from a list of terms.
 */
export function buildUnitsMap(terms) {
  const unitMap = {};
  terms.forEach((term) => {
    term.subjects.forEach((sub) => {
      unitMap[sub.id] = sub.units;
    });
  });
  return unitMap;
}

/**
 * Computes GWA, breakdown details, and USeP academic honor eligibility for a term.
 */
export function calculateTermGWA({
  currentTerm,
  grades,
  units,
  excludedSubjects,
  droppedSubjects = [],
  course,
}) {
  if (!currentTerm) {
    return {
      details: [],
      totalUnits: 0,
      totalWeightedGrades: 0,
      totalEnrolledUnits: 0,
      droppedCount: 0,
      gwa: 0,
      honorStatus: null,
      isFullLoad: false,
      hasFailingGrade: false,
      hasINC: false,
    };
  }

  let totalUnits = 0;
  let totalWeightedGrades = 0;
  const details = [];
  let hasFailingGrade = false;
  let hasINC = false;
  let totalEnrolledUnits = 0;
  let droppedCount = 0;

  currentTerm.subjects.forEach((sub) => {
    const isDropped = droppedSubjects.includes(sub.id);
    if (isDropped) {
      droppedCount++;
      return;
    }

    const val = grades[sub.id];
    const unit = units[sub.id] !== undefined ? units[sub.id] : sub.units;
    const isExcluded = excludedSubjects.includes(sub.id);

    if (!isExcluded) {
      totalEnrolledUnits += unit;
    }

    if (typeof val === 'string' && val.toUpperCase() === 'INC') {
      if (!isExcluded) hasINC = true;
      return;
    }

    const grade = parseFloat(val);
    if (val !== undefined && val !== '' && !isNaN(grade)) {
      if (grade > 3.0 && !isExcluded) hasFailingGrade = true;

      if (grade > 0 && !isExcluded) {
        const product = grade * unit;
        totalWeightedGrades += product;
        totalUnits += unit;
        details.push({
          code: sub.code,
          title: sub.title,
          grade,
          unit,
          product,
        });
      }
    }
  });

  const gwa = totalUnits > 0 ? totalWeightedGrades / totalUnits : 0;

  // Honor Logic
  const activeCurriculum = CURRICULUMS[course] || CURRICULUMS[DEFAULT_COURSE];
  const defaultTerm = activeCurriculum.find((t) => t.name === currentTerm.name);
  const prescribedLoad = defaultTerm
    ? defaultTerm.subjects.reduce((sum, s) => sum + s.units, 0)
    : 0;
  const requiredLoad = prescribedLoad > 0 ? Math.min(18, prescribedLoad) : 18;
  const isFullLoad = totalEnrolledUnits >= requiredLoad;

  let honorStatus = null;
  if (gwa > 0) {
    if (isFullLoad && !hasFailingGrade && !hasINC && droppedCount === 0) {
      if (gwa <= 1.25) {
        honorStatus = 'University Scholar';
      } else if (gwa <= 1.45) {
        honorStatus = 'College Scholar';
      } else if (gwa <= 1.75) {
        honorStatus = "Dean's Lister";
      } else {
        honorStatus = 'Not Qualified';
      }
    } else {
      honorStatus = 'Not Qualified';
    }
  }

  return {
    details,
    totalUnits,
    totalWeightedGrades,
    totalEnrolledUnits,
    prescribedLoad,
    droppedCount,
    gwa,
    honorStatus,
    isFullLoad,
    hasFailingGrade,
    hasINC,
  };
}
