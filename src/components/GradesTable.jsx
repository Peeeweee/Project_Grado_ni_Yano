import { GRADE_OPTIONS } from '../utils/curriculum';
import { getSubjectRequisites } from '../data_prerequisites';

export default function GradesTable({
  subjects,
  grades,
  units,
  excludedSubjects,
  droppedSubjects = [],
  affectedSubjects = [],
  isAddingSubject,
  newSubject,
  onGradeChange,
  onUnitChange,
  onToggleInclusion,
  onToggleDrop,
  onStartEdit,
  onRemoveSubject,
  onStartAdding,
  onCancelAdding,
  onNewSubjectChange,
  onAddSubject,
}) {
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
            <th style={{ width: '90px' }}>Include</th>
            <th style={{ width: '140px' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {subjects.length > 0 ? (
            subjects.map((sub) => {
              const grade = grades[sub.id] !== undefined ? grades[sub.id] : '';
              const isExcluded = excludedSubjects.includes(sub.id);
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

              const rowClasses = [
                isExcluded ? 'row-excluded' : '',
                isDropped ? 'row-dropped' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <tr key={sub.id} className={rowClasses}>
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
                    <span className={isExcluded && !isDropped ? 'status-enrolled' : statusClass}>
                      {isDropped ? 'DROPPED' : isExcluded ? 'EXCLUDED' : remarks}
                    </span>
                  </td>
                  <td className="cell-include">
                    <button
                      type="button"
                      disabled={isDropped}
                      className={`toggle-include-btn ${isExcluded || isDropped ? 'is-excluded' : ''}`}
                      title={
                        isDropped
                          ? 'Restore subject to include in GWA'
                          : isExcluded
                            ? 'Include in GWA'
                            : 'Exclude from GWA'
                      }
                      onClick={() => onToggleInclusion(sub.id)}
                    />
                  </td>
                  <td className="cell-actions">
                    <div className="action-buttons">
                      <button
                        type="button"
                        className={`drop-row-btn ${isDropped ? 'is-dropped' : ''}`}
                        title={
                          isDropped
                            ? 'Restore Dropped Subject'
                            : 'Drop Subject (Irregular Student)'
                        }
                        onClick={() => onToggleDrop(sub.id)}
                      >
                        {isDropped ? '↩' : 'DRP'}
                      </button>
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

      {affectedSubjects.length > 0 && (
        <div className="prereq-impact-panel animate-fade-in">
          <div className="prereq-impact-header">
            <span>⚠️ Irregular Student Prerequisite Impact</span>
            <span className="prereq-impact-count">
              {affectedSubjects.length} downstream subject{affectedSubjects.length > 1 ? 's' : ''}{' '}
              affected
            </span>
          </div>
          <p className="prereq-impact-note">
            Dropping (<code>DRP</code>) or failing (<code>5.00</code>) a prerequisite blocks the
            following subjects in later semesters:
          </p>
          <div className="prereq-impact-list">
            {affectedSubjects.map((item, idx) => (
              <div key={`${item.code}-${idx}`} className="prereq-impact-item">
                <div>
                  <strong>{item.code}</strong> — {item.title}
                  <div className="prereq-impact-term">{item.termName}</div>
                </div>
                <span className="prereq-blocked-badge">
                  Needs {item.blockedBy.join(', ')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="add-subject-container">
        {!isAddingSubject ? (
          <button type="button" className="add-subject-btn" onClick={onStartAdding}>
            + ADD SUBJECT
          </button>
        ) : (
          <div className="add-subject-form animate-fade-in">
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
    </div>
  );
}
