import { useEffect } from 'react';

export default function SubjectModals({
  subjectToDelete,
  onCancelDelete,
  onConfirmDelete,
  errorMessage,
  onCloseError,
  subjectToEdit,
  onEditChange,
  onCancelEdit,
  onSaveEdit,
  courseInfo = null,
  canGoBackCourse = false,
  onSelectCourse,
  onBackCourse,
  onCloseCourse,
}) {
  useEffect(() => {
    if (!courseInfo) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onCloseCourse) onCloseCourse();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [courseInfo, onCloseCourse]);

  return (
    <>
      {courseInfo && (
        <div
          className="modal-overlay course-modal-overlay animate-fade-in"
          onClick={onCloseCourse}
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-info-title"
        >
          <div
            className="modal-card course-info-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="course-info-head">
              <div className="course-info-head-main">
                <div className="course-info-eyebrow">
                  <span className="course-info-code">{courseInfo.code}</span>
                  {courseInfo.units !== null && courseInfo.units !== undefined && (
                    <>
                      <span className="course-info-dot" aria-hidden="true">·</span>
                      <span className="course-info-eyebrow-meta">
                        {courseInfo.units} {Number(courseInfo.units) === 1 ? 'Unit' : 'Units'}
                      </span>
                    </>
                  )}
                  {courseInfo.termName && (
                    <>
                      <span className="course-info-dot" aria-hidden="true">·</span>
                      <span className="course-info-eyebrow-meta">{courseInfo.termName}</span>
                    </>
                  )}
                </div>
                <h3 id="course-info-title" className="course-info-title">
                  {courseInfo.title}
                </h3>
              </div>

              <div className="course-info-head-actions">
                {courseInfo.statusLabel && (
                  <span className={`course-info-status ${courseInfo.statusClass || ''}`}>
                    {courseInfo.statusLabel}
                  </span>
                )}
                <button
                  type="button"
                  className="course-info-close"
                  onClick={onCloseCourse}
                  aria-label="Close course information"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="course-info-stats">
              <div className="course-stat">
                <span className="course-stat-label">Credit Units</span>
                <span className="course-stat-value">
                  {courseInfo.units !== null && courseInfo.units !== undefined
                    ? courseInfo.units
                    : '—'}
                </span>
              </div>
              <div className="course-stat">
                <span className="course-stat-label">Prerequisites</span>
                <span className="course-stat-value">
                  {courseInfo.prerequisites.length + courseInfo.corequisites.length}
                </span>
              </div>
              <div className="course-stat">
                <span className="course-stat-label">Unlocks</span>
                <span className="course-stat-value">{courseInfo.dependents.length}</span>
              </div>
            </div>

            <div className="course-info-body">
              <div className="course-info-section">
                <div className="course-info-section-head">
                  <span className="course-info-label">Prerequisites</span>
                  <span className="course-info-count">{courseInfo.prerequisites.length}</span>
                </div>
                {courseInfo.prerequisites.length > 0 ? (
                  <div className="course-req-list">
                    {courseInfo.prerequisites.map((req) => (
                      <button
                        key={`pre-${req.code}`}
                        type="button"
                        className="course-req-row"
                        onClick={() => onSelectCourse && onSelectCourse(req.code, req)}
                      >
                        <div className="course-req-left">
                          <span className="course-req-code">{req.code}</span>
                          <div className="course-req-text">
                            <span className="course-req-title">
                              {req.title || 'Curriculum Subject'}
                            </span>
                            {req.termName && (
                              <span className="course-req-term">{req.termName}</span>
                            )}
                          </div>
                        </div>
                        <span className="course-req-arrow" aria-hidden="true">›</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="course-info-empty">No prerequisites required.</p>
                )}
              </div>

              {courseInfo.corequisites.length > 0 && (
                <div className="course-info-section">
                  <div className="course-info-section-head">
                    <span className="course-info-label">Co-requisites</span>
                    <span className="course-info-count">{courseInfo.corequisites.length}</span>
                  </div>
                  <div className="course-req-list">
                    {courseInfo.corequisites.map((req) => (
                      <button
                        key={`co-${req.code}`}
                        type="button"
                        className="course-req-row is-coreq"
                        onClick={() => onSelectCourse && onSelectCourse(req.code, req)}
                      >
                        <div className="course-req-left">
                          <span className="course-req-code is-coreq">{req.code}</span>
                          <div className="course-req-text">
                            <span className="course-req-title">
                              {req.title || 'Curriculum Subject'}
                            </span>
                            {req.termName && (
                              <span className="course-req-term">{req.termName}</span>
                            )}
                          </div>
                        </div>
                        <span className="course-req-arrow" aria-hidden="true">›</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="course-info-section">
                <div className="course-info-section-head">
                  <span className="course-info-label">Unlocks / Required By</span>
                  <span className="course-info-count">{courseInfo.dependents.length}</span>
                </div>
                {courseInfo.dependents.length > 0 ? (
                  <div className="course-dep-grid">
                    {courseInfo.dependents.map((dep) => (
                      <button
                        key={`dep-${dep.code}`}
                        type="button"
                        className="course-dep-tile"
                        onClick={() => onSelectCourse && onSelectCourse(dep.code, dep)}
                      >
                        <div className="course-dep-top">
                          <span className="course-dep-code">{dep.code}</span>
                          <span className="course-req-arrow" aria-hidden="true">›</span>
                        </div>
                        <span className="course-dep-title">{dep.title}</span>
                        {dep.termName && (
                          <span className="course-dep-term">{dep.termName}</span>
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="course-info-empty">
                    No downstream subjects depend on this course.
                  </p>
                )}
              </div>
            </div>

            <div className="course-info-footer">
              {canGoBackCourse ? (
                <button type="button" className="course-back-btn" onClick={onBackCourse}>
                  ‹ Back to previous course
                </button>
              ) : (
                <span className="course-footer-hint">
                  Select any linked course to inspect · Esc to close
                </span>
              )}
              <button type="button" className="course-done-btn" onClick={onCloseCourse}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {subjectToDelete && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-card">
            <h3>Remove Subject</h3>
            <p>Are you sure you want to remove this subject? This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="modal-cancel-btn" onClick={onCancelDelete}>
                Cancel
              </button>
              <button className="modal-confirm-btn" onClick={onConfirmDelete}>
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-card error-card">
            <div className="error-icon" aria-hidden="true">!</div>
            <h3>Missing Information</h3>
            <p>{errorMessage}</p>
            <div className="modal-actions" style={{ justifyContent: 'center' }}>
              <button className="modal-ok-btn" onClick={onCloseError}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {subjectToEdit && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-card">
            <div className="card-header" style={{ margin: '-2.5rem -2.5rem 2rem -2.5rem' }}>
              <h3>Edit Subject</h3>
            </div>
            <div className="edit-subject-form">
              <div className="edit-group">
                <label>Subject Code</label>
                <input
                  className="premium-input"
                  value={subjectToEdit.code}
                  onChange={(e) => onEditChange({ ...subjectToEdit, code: e.target.value })}
                />
              </div>
              <div className="edit-group">
                <label>Subject Title</label>
                <input
                  className="premium-input"
                  value={subjectToEdit.title}
                  onChange={(e) => onEditChange({ ...subjectToEdit, title: e.target.value })}
                />
              </div>
              <div className="edit-group">
                <label>Units</label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="premium-input"
                  value={subjectToEdit.units}
                  onChange={(e) => onEditChange({ ...subjectToEdit, units: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-actions" style={{ marginTop: '2rem' }}>
              <button className="modal-cancel-btn" onClick={onCancelEdit}>
                Cancel
              </button>
              <button className="modal-confirm-btn" onClick={onSaveEdit}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
