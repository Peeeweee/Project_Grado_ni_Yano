import { useState, useMemo, useEffect, useRef } from 'react';
import './App.css';
import { CAMPUS_CATALOG, CURRICULUMS } from './data';
import {
  DEFAULT_COLLEGE,
  DEFAULT_COURSE,
  MANUAL_COURSE,
  cloneCurriculum,
  buildUnitsMap,
  calculateTermGWA,
} from './utils/curriculum';
import {
  getAffectedSubjects,
  getCourseDetails,
  getReplacementSubjects,
} from './data_prerequisites';
import {
  fetchColleges,
  fetchProgramCurriculum,
  fetchRecords,
  saveGwaRecord,
  deleteGwaRecord,
} from './services/api';
import LandingLayout from './components/LandingLayout';
import CustomSelect from './components/CustomSelect';
import GradesTable from './components/GradesTable';
import ResultsSection from './components/ResultsSection';
import SubjectModals from './components/SubjectModals';

const DATA_VERSION = '2026-12-01-units-v2';

// Clear stale cached terms/units when official curriculum units are updated
if (typeof window !== 'undefined' && localStorage.getItem('gwa-data-version') !== DATA_VERSION) {
  localStorage.removeItem('gwa-terms');
  localStorage.removeItem('gwa-units');
  localStorage.setItem('gwa-data-version', DATA_VERSION);
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function buildFallbackCatalog() {
  return CAMPUS_CATALOG.map((col, idx) => ({
    id: idx + 1,
    code: col.code,
    name: col.name,
    campus: col.campus,
    programsUrl: col.programsUrl,
    programs: col.programs.map((p, pIdx) => ({
      id: (idx + 1) * 100 + pIdx,
      name: p.name,
      curriculumStatus: p.status === 'complete' && CURRICULUMS[p.curriculumAlias || p.name]
        ? 'complete'
        : 'manual_only',
      prospectusUrl: p.prospectusUrl || null,
    })),
  }));
}

function getTermsForCourse(courseName, programMeta) {
  if (courseName === MANUAL_COURSE || programMeta?.curriculumStatus === 'manual_only') {
    return [{ name: 'Semester 1', subjects: [] }];
  }
  return cloneCurriculum(courseName);
}

function App() {
  // Steps: 0 = Name, 1 = College/Course, 2 = Semester, 3 = Dashboard
  const [step, setStep] = useState(0);

  // Catalog & Backend State
  const [catalog, setCatalog] = useState(buildFallbackCatalog);
  const [apiConnected, setApiConnected] = useState(false);
  const [savedRecords, setSavedRecords] = useState([]);
  const [isSavingRecord, setIsSavingRecord] = useState(false);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState('');

  // User Preferences (Structured Full Name for API & future parameters)
  const [studentProfile, setStudentProfile] = useState(() => {
    const savedProfile = readJSON('gwa-student-profile', null);
    if (savedProfile && typeof savedProfile === 'object') {
      return {
        firstName: savedProfile.firstName || '',
        middleName: savedProfile.middleName || '',
        lastName: savedProfile.lastName || '',
      };
    }
    const legacy = (localStorage.getItem('gwa-student-name') || '').trim();
    if (!legacy) return { firstName: '', middleName: '', lastName: '' };
    const parts = legacy.split(/\s+/);
    if (parts.length === 1) return { firstName: parts[0], middleName: '', lastName: '' };
    return {
      firstName: parts.slice(0, -1).join(' '),
      middleName: '',
      lastName: parts[parts.length - 1],
    };
  });

  const studentName = useMemo(
    () =>
      [studentProfile.firstName, studentProfile.middleName, studentProfile.lastName]
        .map((s) => s.trim())
        .filter(Boolean)
        .join(' '),
    [studentProfile]
  );
  const [college, setCollege] = useState(() => {
    const saved = localStorage.getItem('gwa-college');
    return saved && CAMPUS_CATALOG.some((c) => c.name === saved) ? saved : DEFAULT_COLLEGE;
  });
  const [course, setCourse] = useState(() => {
    const saved = localStorage.getItem('gwa-course');
    if (saved) return saved;
    return DEFAULT_COURSE;
  });

  const [selectedTermIndex, setSelectedTermIndex] = useState(0);
  const [showCalculation, setShowCalculation] = useState(false);

  const selectedCollegeObj = useMemo(
    () => catalog.find((c) => c.name === college) || catalog[0],
    [catalog, college]
  );

  const selectedProgramObj = useMemo(
    () => selectedCollegeObj?.programs.find((p) => p.name === course) || null,
    [selectedCollegeObj, course]
  );

  // Terms Data State
  const [termsData, setTermsData] = useState(() => {
    const activeCurriculum = CURRICULUMS[course]
      ? cloneCurriculum(course)
      : [{ name: 'Semester 1', subjects: [] }];
    const saved = readJSON('gwa-terms', null);
    if (!Array.isArray(saved) || saved.length === 0) return activeCurriculum;

    const synced = saved.map((term) => ({
      ...term,
      subjects: Array.isArray(term.subjects) ? term.subjects.map((s) => ({ ...s })) : [],
    }));
    activeCurriculum.forEach((defTerm) => {
      if (!synced.some((t) => t.name === defTerm.name)) {
        synced.push(defTerm);
      }
    });
    return synced;
  });

  const [grades, setGrades] = useState(() => readJSON('gwa-grades', {}));
  const [units, setUnits] = useState(() => {
    const saved = readJSON('gwa-units', null);
    if (saved && typeof saved === 'object') return saved;
    return buildUnitsMap(CURRICULUMS[course] ? cloneCurriculum(course) : []);
  });
  const [excludedSubjects, setExcludedSubjects] = useState(() => readJSON('gwa-excluded', []));
  const [droppedSubjects, setDroppedSubjects] = useState(() => readJSON('gwa-dropped', []));

  // Subject Form & Modal States
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ code: '', title: '', units: 3 });
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [subjectToEdit, setSubjectToEdit] = useState(null);
  const [courseInfoStack, setCourseInfoStack] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);

  // Manual Calculation State
  const [calculatedResult, setCalculatedResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const calcTimerRef = useRef(null);

  // Hydrate catalog and saved records from Express/PostgreSQL backend when available
  useEffect(() => {
    let active = true;
    fetchColleges()
      .then((data) => {
        if (!active || !Array.isArray(data.colleges) || data.colleges.length === 0) return;
        setCatalog(data.colleges);
        setApiConnected(true);
        return fetchRecords();
      })
      .then((recData) => {
        if (active && recData?.records) {
          setSavedRecords(recData.records);
        }
      })
      .catch(() => {
        if (active) setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
    };
  }, []);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('gwa-grades', JSON.stringify(grades));
  }, [grades]);

  useEffect(() => {
    localStorage.setItem('gwa-units', JSON.stringify(units));
  }, [units]);

  useEffect(() => {
    localStorage.setItem('gwa-student-profile', JSON.stringify(studentProfile));
    localStorage.setItem('gwa-student-name', studentName);
    localStorage.setItem('gwa-college', college);
    localStorage.setItem('gwa-course', course);
  }, [studentProfile, studentName, college, course]);

  useEffect(() => {
    localStorage.setItem('gwa-terms', JSON.stringify(termsData));
  }, [termsData]);

  useEffect(() => {
    localStorage.setItem('gwa-excluded', JSON.stringify(excludedSubjects));
  }, [excludedSubjects]);

  useEffect(() => {
    localStorage.setItem('gwa-dropped', JSON.stringify(droppedSubjects));
  }, [droppedSubjects]);

  const safeTermIndex = selectedTermIndex < termsData.length ? selectedTermIndex : 0;
  const currentTerm = termsData[safeTermIndex] || termsData[0];

  const resetForCourse = async (nextCourse, programMeta = null) => {
    setCourse(nextCourse);
    setGrades({});
    setExcludedSubjects([]);
    setDroppedSubjects([]);
    setSelectedTermIndex(0);
    setCalculatedResult(null);
    setSaveSuccessMessage('');

    // If connected to PostgreSQL backend and program has DB id, load live curriculum
    if (apiConnected && programMeta?.id && programMeta.curriculumStatus === 'complete') {
      try {
        const res = await fetchProgramCurriculum(programMeta.id);
        if (Array.isArray(res.terms) && res.terms.length > 0) {
          setTermsData(res.terms);
          setUnits(buildUnitsMap(res.terms));
          return;
        }
      } catch {
        // Fallback to local bundle below
      }
    }

    const freshTerms = getTermsForCourse(nextCourse, programMeta);
    setTermsData(freshTerms);
    setUnits(buildUnitsMap(freshTerms));
  };

  const handleCollegeChange = (nextCollege) => {
    setCollege(nextCollege);
    const colObj = catalog.find((c) => c.name === nextCollege);
    const firstProgram = colObj?.programs?.[0];
    if (firstProgram) {
      resetForCourse(firstProgram.name, firstProgram);
    }
  };

  const handleCourseChange = (nextCourse) => {
    const progObj = selectedCollegeObj?.programs.find((p) => p.name === nextCourse) || null;
    resetForCourse(nextCourse, progObj);
  };

  const handleTermChange = (termName) => {
    const idx = termsData.findIndex((t) => t.name === termName);
    if (idx !== -1) {
      setSelectedTermIndex(idx);
      setCalculatedResult(null);
      setSaveSuccessMessage('');
    }
  };

  const handleGradeChange = (id, value) => {
    setGrades((prev) => ({ ...prev, [id]: value }));
    setCalculatedResult(null);
    setSaveSuccessMessage('');
  };

  const handleUnitChange = (id, value) => {
    setUnits((prev) => ({ ...prev, [id]: parseFloat(value) || 0 }));
    setCalculatedResult(null);
    setSaveSuccessMessage('');
  };

  const handleStartEdit = (subject) => {
    setSubjectToEdit({
      termIndex: safeTermIndex,
      ...subject,
      units: units[subject.id] !== undefined ? units[subject.id] : subject.units,
    });
  };

  const cancelEdit = () => {
    setSubjectToEdit(null);
  };

  const handleInspectCourse = (code, fallbackSubject = null, pushToStack = false) => {
    const details = getCourseDetails(code, termsData, fallbackSubject);
    if (!details) return;

    let statusLabel = fallbackSubject?.statusLabel || null;
    let statusClass = fallbackSubject?.statusClass || '';
    if (!statusLabel && details.termIndex >= 0) {
      if (details.termIndex < safeTermIndex) {
        statusLabel = 'Earlier Term';
        statusClass = 'status-passed';
      } else if (details.termIndex > safeTermIndex) {
        statusLabel = 'Upcoming Term';
        statusClass = 'status-enrolled';
      } else {
        statusLabel = 'Current Term';
        statusClass = 'status-enrolled';
      }
    }

    const enriched = { ...details, statusLabel, statusClass };
    setCourseInfoStack((prev) => (pushToStack ? [...prev, enriched] : [enriched]));
  };

  const handleBackCourse = () => {
    setCourseInfoStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const handleCloseCourse = () => {
    setCourseInfoStack([]);
  };

  const activeCourseInfo =
    courseInfoStack.length > 0 ? courseInfoStack[courseInfoStack.length - 1] : null;

  const handleSaveEdit = () => {
    if (!subjectToEdit) return;
    const { termIndex, id, code, title, units: editedUnits } = subjectToEdit;
    const parsedUnits = parseFloat(editedUnits) || 0;

    setTermsData((prev) =>
      prev.map((term, idx) =>
        idx !== termIndex
          ? term
          : {
              ...term,
              subjects: term.subjects.map((sub) =>
                sub.id === id ? { ...sub, code, title, units: parsedUnits } : sub
              ),
            }
      )
    );
    setUnits((prev) => ({ ...prev, [id]: parsedUnits }));
    setCalculatedResult(null);
    setSaveSuccessMessage('');
    setSubjectToEdit(null);
  };

  const calculationDetails = useMemo(
    () =>
      calculateTermGWA({
        currentTerm,
        grades,
        units,
        excludedSubjects,
        droppedSubjects,
        course,
      }),
    [currentTerm, grades, units, excludedSubjects, droppedSubjects, course]
  );

  // Check downstream prerequisite impact & eligible replacement subjects for irregular students
  const flaggedCodes = useMemo(() => {
    if (!currentTerm?.subjects) return [];
    return currentTerm.subjects
      .filter((sub) => {
        if (droppedSubjects.includes(sub.id)) return true;
        const g = parseFloat(grades[sub.id]);
        return !isNaN(g) && g > 3.0;
      })
      .map((sub) => sub.code);
  }, [currentTerm, droppedSubjects, grades]);

  const affectedSubjects = useMemo(
    () => getAffectedSubjects(flaggedCodes, termsData),
    [flaggedCodes, termsData]
  );

  const replacementSubjects = useMemo(
    () =>
      getReplacementSubjects({
        allTerms: termsData,
        currentTermIndex: safeTermIndex,
        currentSubjects: currentTerm?.subjects || [],
        flaggedCodes,
      }),
    [termsData, safeTermIndex, currentTerm, flaggedCodes]
  );

  const handleCalculate = () => {
    if (calculationDetails.details.length < 2) {
      setErrorMessage(
        'Calculation requires at least two (2) subjects with grades to compute a true GWA.'
      );
      return;
    }

    if (calcTimerRef.current) clearTimeout(calcTimerRef.current);
    setIsCalculating(true);
    setSaveSuccessMessage('');
    const snapshot = { ...calculationDetails };
    calcTimerRef.current = setTimeout(() => {
      setCalculatedResult(snapshot);
      setIsCalculating(false);
    }, 850);
  };

  const handleSaveRecord = async () => {
    if (!calculatedResult || !apiConnected) return;
    setIsSavingRecord(true);
    setSaveSuccessMessage('');
    try {
      const { record } = await saveGwaRecord({
        studentName: studentName || 'Anonymous USePian',
        firstName: studentProfile.firstName.trim() || null,
        middleName: studentProfile.middleName.trim() || null,
        lastName: studentProfile.lastName.trim() || null,
        campus: selectedCollegeObj?.campus || 'Obrero Campus (Main)',
        collegeName: course === MANUAL_COURSE ? 'Manual Entry' : college,
        programName: course,
        termName: currentTerm?.name || 'Semester 1',
        gwa: Number(calculatedResult.gwa.toFixed(4)),
        totalUnits: calculatedResult.totalUnits,
        totalWeightedPoints: Number(calculatedResult.totalWeightedGrades.toFixed(2)),
        remarks: calculatedResult.gwa <= 3.0 ? 'PASSED' : 'FAILED',
        honorStatus: calculatedResult.honorStatus,
        items: calculatedResult.details,
      });
      setSavedRecords((prev) => [record, ...prev]);
      setSaveSuccessMessage('Saved to PostgreSQL database!');
    } catch (err) {
      setErrorMessage(`Could not save record: ${err.message}`);
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    try {
      await deleteGwaRecord(recordId);
      setSavedRecords((prev) => prev.filter((r) => r.id !== recordId));
    } catch (err) {
      setErrorMessage(`Could not delete record: ${err.message}`);
    }
  };

  const nextStep = () => {
    // If selected program is manual_only on Step 1, jump straight to Dashboard (Step 3)
    if (step === 1 && selectedProgramObj?.curriculumStatus === 'manual_only') {
      setStep(3);
      return;
    }
    setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setStep((prev) => Math.max(0, prev - 1));
  };

  const handleManualInput = () => {
    resetForCourse(MANUAL_COURSE, null);
    setStep(3);
  };

  const handleGoHome = () => {
    if (course === MANUAL_COURSE) {
      const defaultProg = selectedCollegeObj?.programs?.[0];
      if (defaultProg) resetForCourse(defaultProg.name, defaultProg);
    }
    setStep(0);
  };

  const handleRemoveSubject = (subjectId) => {
    setSubjectToDelete({ termIndex: safeTermIndex, subjectId });
  };

  const confirmDelete = () => {
    if (!subjectToDelete) return;
    const { termIndex, subjectId } = subjectToDelete;

    setTermsData((prev) =>
      prev.map((term, idx) =>
        idx !== termIndex
          ? term
          : { ...term, subjects: term.subjects.filter((sub) => sub.id !== subjectId) }
      )
    );

    setGrades((prev) => {
      const next = { ...prev };
      delete next[subjectId];
      return next;
    });
    setUnits((prev) => {
      const next = { ...prev };
      delete next[subjectId];
      return next;
    });
    setExcludedSubjects((prev) => prev.filter((id) => id !== subjectId));
    setCalculatedResult(null);
    setSaveSuccessMessage('');
    setSubjectToDelete(null);
  };

  const cancelDelete = () => {
    setSubjectToDelete(null);
  };

  const toggleSubjectDrop = (id) => {
    setDroppedSubjects((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setCalculatedResult(null);
    setSaveSuccessMessage('');
  };

  const handleAddCurriculumSubject = (sub) => {
    const id = `adv-${sub.id}-${Date.now()}`;
    const subjectItem = {
      id,
      code: sub.code,
      title: sub.title,
      units: Number(sub.units) || 3,
    };

    setTermsData((prev) =>
      prev.map((term, idx) =>
        idx !== safeTermIndex ? term : { ...term, subjects: [...term.subjects, subjectItem] }
      )
    );
    setUnits((prev) => ({ ...prev, [id]: subjectItem.units }));
    setCalculatedResult(null);
    setSaveSuccessMessage('');
  };

  const handleAddSubject = () => {
    if (!newSubject.code.trim() || !newSubject.title.trim()) {
      setErrorMessage('Please enter both the subject code and title before adding.');
      return;
    }

    const id = `custom-${Date.now()}`;
    const parsedUnits = parseFloat(newSubject.units) || 3;
    const subjectItem = {
      id,
      code: newSubject.code.trim(),
      title: newSubject.title.trim(),
      units: parsedUnits,
    };

    setTermsData((prev) =>
      prev.map((term, idx) =>
        idx !== safeTermIndex ? term : { ...term, subjects: [...term.subjects, subjectItem] }
      )
    );
    setUnits((prev) => ({ ...prev, [id]: parsedUnits }));
    setNewSubject({ code: '', title: '', units: 3 });
    setIsAddingSubject(false);
    setCalculatedResult(null);
    setSaveSuccessMessage('');
  };

  const displayGWA = calculatedResult ? calculatedResult.gwa : 0;
  const isManualOnlyProgram =
    course !== MANUAL_COURSE && selectedProgramObj?.curriculumStatus === 'manual_only';

  // Page 1: Full Name (Structured First / Middle / Last)
  if (step === 0) {
    const handleNameSubmit = () => {
      if (!studentProfile.firstName.trim() || !studentProfile.lastName.trim()) {
        setErrorMessage('Please enter both your First Name and Last Name to continue.');
        return;
      }
      nextStep();
    };

    return (
      <>
        <LandingLayout buttonText="PROCEED" onNext={handleNameSubmit} currentStep={1} totalSteps={3}>
          <div className="landing-input-group">
            <div className="fullname-grid">
              <div className="fullname-first">
                <label className="field-label" htmlFor="student-first-name">
                  First Name *
                </label>
                <input
                  id="student-first-name"
                  type="text"
                  className="premium-input"
                  placeholder="First name"
                  value={studentProfile.firstName}
                  onChange={(e) =>
                    setStudentProfile((prev) => ({ ...prev, firstName: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                  autoFocus
                />
              </div>
              <div className="fullname-mi">
                <label className="field-label field-label-center" htmlFor="student-middle-name">
                  M.I.
                </label>
                <input
                  id="student-middle-name"
                  type="text"
                  maxLength={4}
                  className="premium-input mi-input"
                  placeholder="M.I."
                  value={studentProfile.middleName}
                  onChange={(e) =>
                    setStudentProfile((prev) => ({ ...prev, middleName: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                />
              </div>
              <div className="fullname-last">
                <label className="field-label" htmlFor="student-last-name">
                  Last Name *
                </label>
                <input
                  id="student-last-name"
                  type="text"
                  className="premium-input"
                  placeholder="Last name"
                  value={studentProfile.lastName}
                  onChange={(e) =>
                    setStudentProfile((prev) => ({ ...prev, lastName: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                />
              </div>
            </div>
          </div>
        </LandingLayout>
        <SubjectModals
          subjectToDelete={null}
          onCancelDelete={cancelDelete}
          onConfirmDelete={confirmDelete}
          errorMessage={errorMessage}
          onCloseError={() => setErrorMessage(null)}
          subjectToEdit={null}
          onEditChange={setSubjectToEdit}
          onCancelEdit={cancelEdit}
          onSaveEdit={handleSaveEdit}
        />
      </>
    );
  }

  // Page 2: College & Course (All 4 USeP Campuses)
  if (step === 1) {
    return (
      <LandingLayout
        currentStep={2}
        totalSteps={3}
        extraContent={
          <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
            <button
              type="button"
              onClick={handleManualInput}
              className="manual-link-btn"
            >
              Not from USeP? Input Manually ›
            </button>
          </div>
        }
        buttonText="PROCEED"
        onNext={nextStep}
        onBack={prevStep}
        showBack={true}
      >
        <div className="landing-input-group">
          <CustomSelect
            label="College / Academic Unit"
            options={catalog.map((c) => c.name)}
            value={college}
            onChange={handleCollegeChange}
          />
          <CustomSelect
            label="Degree Program"
            options={(selectedCollegeObj?.programs || []).map((p) => p.name)}
            value={course}
            onChange={handleCourseChange}
          />
          {selectedProgramObj?.curriculumStatus === 'manual_only' && (
            <p className="manual-notice-text">
              Prospectus not pre-loaded yet — proceeding will open Manual Subject Entry for this
              program.
            </p>
          )}
        </div>
      </LandingLayout>
    );
  }

  // Page 3: Semester
  if (step === 2) {
    return (
      <LandingLayout
        buttonText="PROCEED"
        onNext={nextStep}
        onBack={prevStep}
        showBack={true}
        currentStep={3}
        totalSteps={3}
      >
        <div className="landing-input-group">
          <CustomSelect
            label="Academic Semester / Term"
            options={termsData.map((t) => t.name)}
            value={currentTerm?.name || ''}
            onChange={handleTermChange}
          />
        </div>
      </LandingLayout>
    );
  }

  // Page 4: Main Dashboard (Step === 3)
  return (
    <>
      <div className="container animate-fade-in">
        <div className="header">
          <div className="header-left">
            <div className="app-branding" onClick={handleGoHome}>
              Grado ni Yano · {apiConnected ? 'Cloud DB' : 'Local Mode'}
            </div>
            <h1 className="title" onClick={handleGoHome} title="Go to Home">
              Report of Grades
            </h1>
            <div className="student-info-header">
              <div className="student-name-display">{studentName}</div>
              {course === MANUAL_COURSE ? (
                <div className="student-details-display">Manual Grade Entry</div>
              ) : (
                <>
                  <div className="student-details-display">
                    {selectedCollegeObj?.campus} · {college}
                  </div>
                  <div className="student-details-display">{course}</div>
                  <div className="student-details-display">{currentTerm?.name}</div>
                </>
              )}
            </div>
          </div>

          <div className="controls">
            <div className="gwa-badge">
              <span className="gwa-number">
                {displayGWA > 0 ? Number(displayGWA).toFixed(4) : '--'}
              </span>
              <span
                className={`remarks-status ${
                  displayGWA > 3.0 ? 'status-failed' : 'status-passed'
                }`}
              >
                {displayGWA > 0 ? (displayGWA <= 3.0 ? 'PASSED' : 'FAILED') : '--'}
              </span>
            </div>

            <div className="header-nav-btns">
              {course !== MANUAL_COURSE && !isManualOnlyProgram && (
                <button
                  type="button"
                  className="home-btn secondary"
                  title="Back to Semester List"
                  onClick={() => setStep(2)}
                >
                  ‹ Back
                </button>
              )}

              <button type="button" className="home-btn" title="Go to Home" onClick={handleGoHome}>
                Home
              </button>
            </div>
          </div>
        </div>

        {isManualOnlyProgram && (
          <div
            className="formula-box"
            style={{ marginBottom: '1.25rem', textAlign: 'left', fontSize: '0.88rem' }}
          >
            <strong>Manual Entry Mode for {course}:</strong> This program&apos;s official prospectus
            is not yet pre-loaded. Add your subjects below using <strong>+ ADD SUBJECT</strong>.
            {selectedProgramObj?.prospectusUrl && (
              <>
                {' '}
                <a
                  href={selectedProgramObj.prospectusUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: '#8b2626', fontWeight: 700 }}
                >
                  Open Official USeP Prospectus ↗
                </a>
              </>
            )}
          </div>
        )}

        <GradesTable
          subjects={currentTerm?.subjects || []}
          allTerms={termsData}
          grades={grades}
          units={units}
          droppedSubjects={droppedSubjects}
          affectedSubjects={affectedSubjects}
          replacementSubjects={replacementSubjects}
          enrolledUnits={calculationDetails.totalEnrolledUnits}
          prescribedLoad={calculationDetails.prescribedLoad}
          isAddingSubject={isAddingSubject}
          newSubject={newSubject}
          onGradeChange={handleGradeChange}
          onUnitChange={handleUnitChange}
          onToggleDrop={toggleSubjectDrop}
          onAddCurriculumSubject={handleAddCurriculumSubject}
          onInspectCourse={(code, sub) => handleInspectCourse(code, sub, false)}
          onStartEdit={handleStartEdit}
          onRemoveSubject={handleRemoveSubject}
          onStartAdding={() => setIsAddingSubject(true)}
          onCancelAdding={() => setIsAddingSubject(false)}
          onNewSubjectChange={setNewSubject}
          onAddSubject={handleAddSubject}
        />

        <ResultsSection
          termName={currentTerm?.name || ''}
          showCalculation={showCalculation}
          onToggleCalculation={() => setShowCalculation((prev) => !prev)}
          isCalculating={isCalculating}
          onCalculate={handleCalculate}
          calculationDetails={calculationDetails}
          calculatedResult={calculatedResult}
          apiConnected={apiConnected}
          isSavingRecord={isSavingRecord}
          saveSuccessMessage={saveSuccessMessage}
          onSaveRecord={handleSaveRecord}
          savedRecords={savedRecords}
          onDeleteRecord={handleDeleteRecord}
        />
      </div>

      <SubjectModals
        subjectToDelete={subjectToDelete}
        onCancelDelete={cancelDelete}
        onConfirmDelete={confirmDelete}
        errorMessage={errorMessage}
        onCloseError={() => setErrorMessage(null)}
        subjectToEdit={subjectToEdit}
        onEditChange={setSubjectToEdit}
        onCancelEdit={cancelEdit}
        onSaveEdit={handleSaveEdit}
        courseInfo={activeCourseInfo}
        canGoBackCourse={courseInfoStack.length > 1}
        onSelectCourse={(code, sub) => handleInspectCourse(code, sub, true)}
        onBackCourse={handleBackCourse}
        onCloseCourse={handleCloseCourse}
      />
    </>
  );
}

export default App;
