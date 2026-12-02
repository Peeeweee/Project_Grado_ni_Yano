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
          className="modal-overlay animate-fade-in"
          onClick={onCloseCourse}
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-info-title"
        >
          <div
            className="modal-card course-info-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="course-info-header">
              <div className="course-info-badges">
                <span className="course-info-code">{courseInfo.code}</span>
                {courseInfo.units !== null && courseInfo.units !== undefined && (
                  <span className="course-info-units">
                    {courseInfo.units} {Number(courseInfo.units) === 1 ? 'unit' : 'units'}
                  </span>
                )}
                {courseInfo.statusLabel && (
                  <span className={`course-info-status ${courseInfo.statusClass || ''}`}>
                    {courseInfo.statusLabel}
                  </span>
                )}
              </div>
              <button
                type="button"
                className="course-info-close"
                onClick={onCloseCourse}
                aria-label="Close course information"
              >
                ×
              </button>
            </div>

            <h3 id="course-info-title" className="course-info-title">
              {courseInfo.title}
            </h3>

            {courseInfo.termName && (
              <div className="course-info-meta">
                <span className="course-info-label">Term</span>
                <span className="course-info-value">{courseInfo.termName}</span>
              </div>
            )}

            <div className="course-info-section">
              <div className="course-info-label">Prerequisites</div>
              {courseInfo.prerequisites.length > 0 ? (
                <div className="course-info-chips">
                  {courseInfo.prerequisites.map((req) => (
                    <button
                      key={`pre-${req.code}`}
                      type="button"
                      className="course-chip"
                      onClick={() => onSelectCourse && onSelectCourse(req.code, req)}
                    >
                      <strong>{req.code}</strong>
                      {req.title && <span>{req.title}</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="course-info-empty">None</p>
              )}
            </div>

            {courseInfo.corequisites.length > 0 && (
              <div className="course-info-section">
                <div className="course-info-label">Co-requisites</div>
                <div className="course-info-chips">
                  {courseInfo.corequisites.map((req) => (
                    <button
                      key={`co-${req.code}`}
                      type="button"
                      className="course-chip is-coreq"
                      onClick={() => onSelectCourse && onSelectCourse(req.code, req)}
                    >
                      <strong>{req.code}</strong>
                      {req.title && <span>{req.title}</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="course-info-section">
              <div className="course-info-label">Required By</div>
              {courseInfo.dependents.length > 0 ? (
                <div className="course-info-chips">
                  {courseInfo.dependents.map((dep) => (
                    <button
                      key={`dep-${dep.code}`}
                      type="button"
                      className="course-chip is-dependent"
                      onClick={() => onSelectCourse && onSelectCourse(dep.code, dep)}
                    >
                      <strong>{dep.code}</strong>
                      {dep.title && <span>{dep.title}</span>}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="course-info-empty">No downstream subjects listed</p>
              )}
            </div>

            <div className="course-info-footer">
              {canGoBackCourse ? (
                <button type="button" className="modal-cancel-btn" onClick={onBackCourse}>
                  ‹ Back
                </button>
              ) : (
                <span />
              )}
              <button type="button" className="modal-ok-btn" onClick={onCloseCourse}>
                Close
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
