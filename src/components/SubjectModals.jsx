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
}) {
  return (
    <>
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
            <div className="error-icon">⚠️</div>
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
              <span className="card-icon">✏️</span>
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
