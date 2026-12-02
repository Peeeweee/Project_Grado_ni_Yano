import { Fragment, useState } from 'react';
import { GRADE_OPTIONS } from '../utils/curriculum';
import { getSubjectRequisites } from '../data_prerequisites';

export default function GradesTable({
  subjects,
  grades,
  units,
  droppedSubjects = [],
  affectedSubjects = [],
  replacementSubjects = { eligible: [], unavailable: [] },
  enrolledUnits = 0,
  prescribedLoad = 0,
  isAddingSubject,
  newSubject,
  onGradeChange,
  onUnitChange,
  onToggleDrop,
  onAddCurriculumSubject,
  onInspectCourse,
  onStartEdit,
  onRemoveSubject,
  onStartAdding,
  onCancelAdding,
  onNewSubjectChange,
  onAddSubject,
}) {
  const [addMode, setAddMode] = useState('curriculum'); // 'curriculum' | 'custom'
  const [showAllReplacements, setShowAllReplacements] = useState(false);
  const [expandedDropId, setExpandedDropId] = useState(null);

  const eligibleList = replacementSubjects.eligible || [];
  const visibleReplacements = showAllReplacements ? eligibleList : eligibleList.slice(0, 4);

  const latestDroppedId =
    droppedSubjects.length > 0 ? droppedSubjects[droppedSubjects.length - 1] : null;
  const activeDropId =
    expandedDropId === '__none__'
      ? null
      : expandedDropId && droppedSubjects.includes(expandedDropId)
        ? expandedDropId
        : latestDroppedId;

  const handleToggleDropClick = (subId, isCurrentlyDropped) => {
    onToggleDrop(subId);
    if (!isCurrentlyDropped) {
      setExpandedDropId(subId);
      setShowAllReplacements(false);
    } else if (expandedDropId === subId) {
      setExpandedDropId(null);
    }
  };

  return (
    <div className="grades-card">
      <table className="grades-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Title</th>
            <th>Unit</th>
            <th>Final</th>
            <th className="mobile-hide">Remarks</th>
            <th style={{ width: '110px' }}>Status</th>
            <th style={{ width: '96px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {subjects.length > 0 ? (
            subjects.map((sub) => {
              const grade = grades[sub.id] !== undefined ? grades[sub.id] : '';
              const isDropped = droppedSubjects.includes(sub.id);
              const { prerequisites, corequisites } = getSubjectRequisites(sub.code);
              const currentUnits = units[sub.id] !== undefined ? units[sub.id] : sub.units;

              let remarks = 'ENROLLED';
              let statusClass = 'status-enrolled';

              if (isDropped) {
                remarks = 'DROPPED';
                statusClass = 'status-dropped';
              } else if (grade !== '' && grade !== null) {
                if (typeof grade === 'string' && grade.toUpperCase() === 'INC') {
                  remarks = 'INCOMPLETE';
                  statusClass = 'status-failed';
                } else {
                  const g = parseFloat(grade);
                  if (!isNaN(g)) {
                    if (g <= 3.0) {
                      remarks = 'PASSED';
                      statusClass = 'status-passed';
                    } else {
                      remarks = 'FAILED';
                      statusClass = 'status-failed';
                    }
                  }
                }
              }

              const inspectSubjectPayload = {
                ...sub,
                units: currentUnits,
                statusLabel: remarks,
                statusClass,
              };

              const isInlineExpanded = isDropped && activeDropId === sub.id;

              return (
                <Fragment key={sub.id}>
                  <tr className={isDropped ? 'row-dropped' : ''}>
                    <td className="subject-code">
                      <button
                        type="button"
                        className="course-link-btn course-code-btn"
                        title={`View course info for ${sub.code}`}
                        onClick={() => onInspectCourse && onInspectCourse(sub.code, inspectSubjectPayload)}
                      >
                        {sub.code}
                      </button>
                    </td>
                    <td className="subject-title">
                      <div>
                        <button
                          type="button"
                          className="course-link-btn course-title-btn"
                          title={`View course info for ${sub.title}`}
                          onClick={() => onInspectCourse && onInspectCourse(sub.code, inspectSubjectPayload)}
                        >
                          {sub.title}
                        </button>
                      </div>
                      {(prerequisites.length > 0 || corequisites.length > 0) && (
                        <div className="subject-reqs">
                          {prerequisites.length > 0 && (
                            <span className="req-pill">
                              Pre-req:{' '}
                              {prerequisites.map((reqCode, idx) => (
                                <Fragment key={reqCode}>
                                  {idx > 0 && ', '}
                                  <button
                                    type="button"
                                    className="req-code-link"
                                    title={`View course info for ${reqCode}`}
                                    onClick={() => onInspectCourse && onInspectCourse(reqCode)}
                                  >
                                    {reqCode}
                                  </button>
                                </Fragment>
                              ))}
                            </span>
                          )}
                          {corequisites.length > 0 && (
                            <span className="req-pill coreq">
                              Co-req:{' '}
                              {corequisites.map((reqCode, idx) => (
                                <Fragment key={reqCode}>
                                  {idx > 0 && ', '}
                                  <button
                                    type="button"
                                    className="req-code-link"
                                    title={`View course info for ${reqCode}`}
                                    onClick={() => onInspectCourse && onInspectCourse(reqCode)}
                                  >
                                    {reqCode}
                                  </button>
                                </Fragment>
                              ))}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="cell-unit" data-label="Unit">
                      <input
                        className="unit-input"
                        type="number"
                        min="0"
                        step="0.5"
                        disabled={isDropped}
                        value={currentUnits}
                        onChange={(e) => onUnitChange(sub.id, e.target.value)}
                      />
                    </td>
                    <td className="cell-grade" data-label="Final">
                      {isDropped ? (
                        <span className="dropped-grade-pill">DRP</span>
                      ) : (
                        <select
                          className="grade-input"
                          value={grade}
                          onChange={(e) => onGradeChange(sub.id, e.target.value)}
                        >
                          <option value="">--</option>
                          {GRADE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="mobile-hide">
                      <span className={statusClass}>{remarks}</span>
                    </td>
                    <td className="cell-include">
                      <button
                        type="button"
                        className={`status-toggle-pill ${isDropped ? 'is-dropped' : 'is-enrolled'}`}
                        title={
                          isDropped
                            ? 'Official drop (AW/DRP) — excluded from GWA. Click to restore.'
                            : 'Click to drop this subject (AW/DRP)'
                        }
                        onClick={() => handleToggleDropClick(sub.id, isDropped)}
                      >
                        {isDropped ? 'DROPPED' : 'ENROLLED'}
                      </button>
                    </td>
                    <td className="cell-actions">
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="edit-row-btn"
                          title="Edit Subject"
                          onClick={() => onStartEdit(sub)}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          className="remove-btn"
                          title="Remove Subject"
                          onClick={() => onRemoveSubject(sub.id)}
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Inline Eligible Replacement Subjects directly below the dropped subject */}
                  {isDropped && (
                    <tr className="replacement-inline-row">
                      <td colSpan="7" className="replacement-inline-cell">
                        {eligibleList.length === 0 ? (
                          <div className="replacement-collapsed-bar is-empty">
                            <span>
                              No eligible same-semester replacement subjects available for{' '}
                              <strong>{sub.code}</strong> under USeP year-standing rules (higher-year
                              majors are restricted; only same-semester EGE electives with met
                              prerequisites can be added during the Adding/Changing period).
                            </span>
                          </div>
                        ) : isInlineExpanded ? (
                          <div className="replacement-panel replacement-panel-inline animate-fade-in">
                            <div className="replacement-header">
                              <span>Eligible Replacement Subjects (Irregular Load)</span>
                              <div className="replacement-header-actions">
                                {prescribedLoad > 0 && (
                                  <span
                                    className={`replacement-load-pill ${
                                      enrolledUnits >= prescribedLoad ? 'is-full' : ''
                                    }`}
                                  >
                                    Load: {enrolledUnits}/{prescribedLoad}u
                                  </span>
                                )}
                                <span className="replacement-count">
                                  {eligibleList.length} available
                                </span>
                                <button
                                  type="button"
                                  className="replacement-toggle-btn"
                                  onClick={() => setExpandedDropId('__none__')}
                                >
                                  Hide
                                </button>
                              </div>
                            </div>
                            <p className="replacement-note">
                              Same-semester EGE electives eligible to replace dropped{' '}
                              <strong>{sub.code}</strong> (prerequisites met):
                            </p>
                            <div className="replacement-grid">
                              {visibleReplacements.map((rep) => {
                                const wouldOverload =
                                  prescribedLoad > 0 &&
                                  enrolledUnits + (Number(rep.units) || 0) > prescribedLoad;
                                return (
                                  <div key={`${rep.fromTerm}-${rep.id}`} className="replacement-card">
                                    <div className="replacement-info">
                                      <div className="replacement-top">
                                        <button
                                          type="button"
                                          className="course-link-btn replacement-code-btn"
                                          onClick={() =>
                                            onInspectCourse && onInspectCourse(rep.code, rep)
                                          }
                                        >
                                          <strong>{rep.code}</strong>
                                        </button>
                                        <span className="replacement-units">{rep.units}u</span>
                                        <span className="replacement-tag">{rep.tag}</span>
                                        {wouldOverload && (
                                          <span className="replacement-overload-tag">Overload</span>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        className="course-link-btn replacement-title"
                                        onClick={() =>
                                          onInspectCourse && onInspectCourse(rep.code, rep)
                                        }
                                      >
                                        {rep.title}
                                      </button>
                                      <div className="replacement-term">From: {rep.fromTerm}</div>
                                    </div>
                                    <button
                                      type="button"
                                      className="replacement-add-btn"
                                      onClick={() => onAddCurriculumSubject(rep)}
                                    >
                                      + Add
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                            {eligibleList.length > 4 && (
                              <button
                                type="button"
                                className="replacement-more-btn"
                                onClick={() => setShowAllReplacements((prev) => !prev)}
                              >
                                {showAllReplacements
                                  ? 'Show fewer suggestions'
                                  : `View all ${eligibleList.length} eligible subjects`}
                              </button>
                            )}
                            <p className="replacement-policy-note">
                              USeP Policy: Adding/replacing subjects is only permitted during the
                              official Adding/Changing period with Adviser &amp; Dean approval.
                              Official drops (AW/DRP) on or before midterms are excluded from GWA
                              but disqualify from Dean&apos;s List for the semester.
                            </p>
                          </div>
                        ) : (
                          <div className="replacement-collapsed-bar">
                            <span>
                              Eligible Replacement Subjects ({eligibleList.length} available) for{' '}
                              <strong>{sub.code}</strong>
                            </span>
                            <button
                              type="button"
                              className="replacement-toggle-btn"
                              onClick={() => {
                                setExpandedDropId(sub.id);
                                setShowAllReplacements(false);
                              }}
                            >
                              Show replacements
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" className="empty-table-msg">
                No subjects added yet. Click <strong>+ ADD SUBJECT</strong> below to start manual
                input.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Prerequisite Cascade Warning (when dropped or failed subjects block later courses) */}
      {affectedSubjects.length > 0 && (
        <div className="prereq-impact-panel animate-fade-in">
          <div className="prereq-impact-header">
            <span>Prerequisite Impact Warning</span>
            <span className="prereq-impact-count">
              {affectedSubjects.length} future subject{affectedSubjects.length > 1 ? 's' : ''}{' '}
              blocked
            </span>
          </div>
          <p className="prereq-impact-note">
            Dropping (<code>DRP</code>) or failing (<code>5.00</code>) a prerequisite prevents
            enrolling in these downstream subjects until completed:
          </p>
          <div className="prereq-impact-list">
            {affectedSubjects.map((item, idx) => (
              <div key={`${item.code}-${idx}`} className="prereq-impact-item">
                <div>
                  <button
                    type="button"
                    className="course-link-btn"
                    onClick={() => onInspectCourse && onInspectCourse(item.code, item)}
                  >
                    <strong>{item.code}</strong> — {item.title}
                  </button>
                  <div className="prereq-impact-term">{item.termName}</div>
                </div>
                <span className="prereq-blocked-badge">Needs {item.blockedBy.join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="add-subject-container">
        {!isAddingSubject ? (
          <button
            type="button"
            className="add-subject-btn"
            onClick={() => {
              setAddMode(eligibleList.length > 0 ? 'curriculum' : 'custom');
              onStartAdding();
            }}
          >
            + ADD SUBJECT
          </button>
        ) : (
          <div className="add-subject-panel animate-fade-in">
            {eligibleList.length > 0 && (
              <div className="add-mode-tabs">
                <button
                  type="button"
                  className={`add-mode-tab ${addMode === 'curriculum' ? 'is-active' : ''}`}
                  onClick={() => setAddMode('curriculum')}
                >
                  From Curriculum ({eligibleList.length} Eligible)
                </button>
                <button
                  type="button"
                  className={`add-mode-tab ${addMode === 'custom' ? 'is-active' : ''}`}
                  onClick={() => setAddMode('custom')}
                >
                  Custom Subject
                </button>
              </div>
            )}

            {addMode === 'curriculum' && eligibleList.length > 0 ? (
              <div className="curriculum-picker-list">
                {eligibleList.map((sub) => (
                  <div key={`pick-${sub.fromTerm}-${sub.id}`} className="replacement-card">
                    <div className="replacement-info">
                      <div className="replacement-top">
                        <button
                          type="button"
                          className="course-link-btn replacement-code-btn"
                          onClick={() => onInspectCourse && onInspectCourse(sub.code, sub)}
                        >
                          <strong>{sub.code}</strong>
                        </button>
                        <span className="replacement-units">{sub.units}u</span>
                        <span className="replacement-tag">{sub.tag}</span>
                      </div>
                      <button
                        type="button"
                        className="course-link-btn replacement-title"
                        onClick={() => onInspectCourse && onInspectCourse(sub.code, sub)}
                      >
                        {sub.title}
                      </button>
                      <div className="replacement-term">From: {sub.fromTerm}</div>
                    </div>
                    <button
                      type="button"
                      className="replacement-add-btn"
                      onClick={() => onAddCurriculumSubject(sub)}
                    >
                      + Add
                    </button>
                  </div>
                ))}
                <div style={{ marginTop: '0.75rem', textAlign: 'right' }}>
                  <button type="button" className="cancel-add-btn" onClick={onCancelAdding}>
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <div className="add-subject-form">
                <input
                  className="new-input code-field"
                  placeholder="Code"
                  value={newSubject.code}
                  onChange={(e) => onNewSubjectChange({ ...newSubject, code: e.target.value })}
                />
                <input
                  className="new-input title-field"
                  placeholder="Title"
                  value={newSubject.title}
                  onChange={(e) => onNewSubjectChange({ ...newSubject, title: e.target.value })}
                />
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  className="new-input unit-field"
                  placeholder="3"
                  value={newSubject.units}
                  onChange={(e) => onNewSubjectChange({ ...newSubject, units: e.target.value })}
                />
                <div className="add-actions">
                  <button type="button" className="confirm-add-btn" onClick={onAddSubject}>
                    Add
                  </button>
                  <button type="button" className="cancel-add-btn" onClick={onCancelAdding}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
