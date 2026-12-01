import { useState } from 'react';
import { GRADE_OPTIONS } from '../utils/curriculum';
import { getSubjectRequisites } from '../data_prerequisites';

export default function GradesTable({
  subjects,
  grades,
  units,
  droppedSubjects = [],
  affectedSubjects = [],
  replacementSubjects = { eligible: [], unavailable: [] },
  isAddingSubject,
  newSubject,
  onGradeChange,
  onUnitChange,
  onToggleDrop,
  onAddCurriculumSubject,
  onStartEdit,
  onRemoveSubject,
  onStartAdding,
  onCancelAdding,
  onNewSubjectChange,
  onAddSubject,
}) {
  const [addMode, setAddMode] = useState('curriculum'); // 'curriculum' | 'custom'
  const [showAllReplacements, setShowAllReplacements] = useState(false);

  const hasDropped = droppedSubjects.length > 0;
  const eligibleList = replacementSubjects.eligible || [];
  const visibleReplacements = showAllReplacements ? eligibleList : eligibleList.slice(0, 4);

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

              return (
                <tr key={sub.id} className={isDropped ? 'row-dropped' : ''}>
                  <td className="subject-code">{sub.code}</td>
                  <td className="subject-title">
                    <div>{sub.title}</div>
                    {(prerequisites.length > 0 || corequisites.length > 0) && (
                      <div className="subject-reqs">
                        {prerequisites.length > 0 && (
                          <span className="req-pill">Pre-req: {prerequisites.join(', ')}</span>
                        )}
                        {corequisites.length > 0 && (
                          <span className="req-pill coreq">Co-req: {corequisites.join(', ')}</span>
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
                      value={units[sub.id] !== undefined ? units[sub.id] : sub.units}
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
                          ? 'Click to restore this subject'
                          : 'Click to drop this subject (DRP)'
                      }
                      onClick={() => onToggleDrop(sub.id)}
                    >
                      {isDropped ? 'DROPPED ↩' : 'ENROLLED'}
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

      {/* Irregular Student Replacement Suggestions (shown when 1+ subject is dropped) */}
      {hasDropped && eligibleList.length > 0 && (
        <div className="replacement-panel animate-fade-in">
          <div className="replacement-header">
            <span>🔄 Eligible Replacement Subjects (Irregular Load)</span>
            <span className="replacement-count">{eligibleList.length} available</span>
          </div>
          <p className="replacement-note">
            You dropped {droppedSubjects.length} subject{droppedSubjects.length > 1 ? 's' : ''}.
            These curriculum subjects have all prerequisites met (or no prerequisites) and can be
            added to your current load:
          </p>
          <div className="replacement-grid">
            {visibleReplacements.map((sub) => (
              <div key={`${sub.fromTerm}-${sub.id}`} className="replacement-card">
                <div className="replacement-info">
                  <div className="replacement-top">
                    <strong>{sub.code}</strong>
                    <span className="replacement-units">{sub.units}u</span>
                    <span className="replacement-tag">{sub.tag}</span>
                  </div>
                  <div className="replacement-title">{sub.title}</div>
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
        </div>
      )}

      {/* Prerequisite Cascade Warning (when dropped or failed subjects block later courses) */}
      {affectedSubjects.length > 0 && (
        <div className="prereq-impact-panel animate-fade-in">
          <div className="prereq-impact-header">
            <span>⚠️ Prerequisite Impact Warning</span>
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
                  <strong>{item.code}</strong> — {item.title}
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
                        <strong>{sub.code}</strong>
                        <span className="replacement-units">{sub.units}u</span>
                        <span className="replacement-tag">{sub.tag}</span>
                      </div>
                      <div className="replacement-title">{sub.title}</div>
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
