export default function ResultsSection({
  termName,
  showCalculation,
  onToggleCalculation,
  isCalculating,
  onCalculate,
  calculationDetails,
  calculatedResult,
  apiConnected,
  isSavingRecord,
  saveSuccessMessage,
  onSaveRecord,
  savedRecords,
  onDeleteRecord,
}) {
  const displayGWA = calculatedResult ? calculatedResult.gwa : 0;

  return (
    <div className="results-grid animate-fade-in">
      <div className="calculation-section">
        <div className="calc-actions">
          <button
            className={`calc-toggle-btn ${showCalculation ? 'active' : ''}`}
            onClick={onToggleCalculation}
          >
            {showCalculation ? 'Hide Computation' : 'Show Computation'}
          </button>

          <button
            type="button"
            className={`calculate-trigger-btn ${isCalculating ? 'is-loading' : ''}`}
            onClick={onCalculate}
            disabled={isCalculating}
          >
            {isCalculating ? (
              <span className="calc-btn-loading">
                <span className="calc-spinner" aria-hidden="true" />
                <span>Computing GWA...</span>
              </span>
            ) : (
              'Calculate My GWA'
            )}
          </button>
        </div>

        {showCalculation && (
          <div className="computation-card">
            <div className="card-header">
              <span className="card-icon">Σ</span>
              <h3>Semester GWA Computation</h3>
            </div>

            <div className="formula-box">
              <code>GWA = Σ(Grade × Units) / ΣUnits</code>
            </div>

            {calculationDetails.details.length > 0 ? (
              <div className="steps-container">
                <div className="step-list">
                  {calculationDetails.details.map((item, idx) => (
                    <div key={`${item.code}-${idx}`} className="step-row">
                      <span className="step-subject">{item.code}</span>
                      <span className="step-math">
                        {item.grade.toFixed(2)} <span className="math-label">grade</span> ×{' '}
                        {item.unit} <span className="math-label">units</span> ={' '}
                        <strong>{item.product.toFixed(2)}</strong>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="summary-section">
                  <div className="summary-row">
                    <span>Total Units</span>
                    <strong>{calculationDetails.totalUnits}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Total Weighted Points</span>
                    <strong>{calculationDetails.totalWeightedGrades.toFixed(2)}</strong>
                  </div>
                  <div className="final-step">
                    <span className="equals">→</span>
                    <span>
                      {calculationDetails.totalWeightedGrades.toFixed(2)} /{' '}
                      {calculationDetails.totalUnits} =
                    </span>
                    <span className="highlight-result">
                      {displayGWA > 0 ? displayGWA.toFixed(4) : '----'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="empty-msg">Enter some grades to see the detailed breakdown.</p>
            )}
          </div>
        )}

        {apiConnected && (
          <div className="computation-card" style={{ marginTop: '1.5rem' }}>
            <div className="card-header">
              <span className="card-icon">☁️</span>
              <h3>Saved Cloud GWA History</h3>
            </div>
            {savedRecords.length > 0 ? (
              <div className="step-list">
                {savedRecords.map((rec) => (
                  <div key={rec.id} className="step-row">
                    <div>
                      <span className="step-subject">{rec.student_name}</span>
                      <div style={{ fontSize: '0.78rem', color: '#777' }}>
                        {rec.program_name} · {rec.term_name}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <strong>{Number(rec.gwa).toFixed(4)}</strong>
                      <span
                        className={rec.remarks === 'PASSED' ? 'status-passed' : 'status-failed'}
                      >
                        {rec.honor_status && rec.honor_status !== 'Not Qualified'
                          ? rec.honor_status
                          : rec.remarks}
                      </span>
                      <button
                        className="remove-btn"
                        title="Delete saved record"
                        onClick={() => onDeleteRecord(rec.id)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-msg">
                No records saved to PostgreSQL yet. Compute your GWA and click{' '}
                <strong>Save to Cloud DB</strong>.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="overall-summary-card">
        <div className="card-header">
          <span className="card-icon">🎓</span>
          <h3>Academic Summary</h3>
        </div>
        <div className="summary-content">
          {isCalculating ? (
            <div className="summary-loading-state animate-fade-in">
              <div className="summary-orbit-loader" aria-hidden="true">
                <span className="orbit-ring" />
                <span className="orbit-core">Σ</span>
              </div>
              <span className="summary-loading-title">Calculating GWA...</span>
              <div className="summary-loading-bar">
                <span className="summary-loading-fill" />
              </div>
            </div>
          ) : (
            <div className="summary-badge-item">
              <span className="item-label">SEMESTER GWA</span>
              <span className={`item-value ${displayGWA > 0 ? 'animate-pop' : ''}`}>
                {displayGWA > 0 ? Number(displayGWA).toFixed(4) : '--'}
              </span>
            </div>
          )}
          {!isCalculating && calculatedResult && displayGWA > 0 && (
            <>
              <div
                className={`status-pill ${displayGWA <= 3.0 ? 'status-passed' : 'status-failed'}`}
              >
                {displayGWA <= 3.0 ? 'PASSED' : 'FAILED'}
              </div>

              <div className="honors-container">
                {calculatedResult.honorStatus &&
                calculatedResult.honorStatus !== 'Not Qualified' ? (
                  <div className="honor-badge animate-pop">
                    <span className="honor-icon">🎖️</span>
                    <div className="honor-texts">
                      <span className="honor-title">{calculatedResult.honorStatus}</span>
                      <span className="honor-subtitle">OFFICIAL DEAN&apos;S LISTER</span>
                    </div>
                  </div>
                ) : (
                  <div className="honor-disqualified animate-pop">
                    <span className="dq-label">HONOR STATUS</span>
                    <span className="dq-value">NOT DEAN&apos;S LIST</span>
                    <div className="dq-reasons">
                      {!calculatedResult.isFullLoad && <span>• Underloaded (Min 18 units)</span>}
                      {calculatedResult.droppedCount > 0 && (
                        <span>• Dropped subject(s) detected (DRP)</span>
                      )}
                      {calculatedResult.hasFailingGrade && (
                        <span>• Failing Grade detected (Above 3.0)</span>
                      )}
                      {calculatedResult.hasINC && <span>• Incomplete (INC) detected</span>}
                      {displayGWA > 1.75 && <span>• GWA must be 1.75 or better</span>}
                    </div>
                  </div>
                )}
              </div>

              {apiConnected && (
                <div style={{ marginTop: '1.25rem' }}>
                  <button
                    className="calc-toggle-btn"
                    style={{ width: '100%', padding: '0.75rem 1rem' }}
                    onClick={onSaveRecord}
                    disabled={isSavingRecord}
                  >
                    {isSavingRecord ? 'Saving to PostgreSQL...' : '☁️ Save to Cloud DB'}
                  </button>
                  {saveSuccessMessage && (
                    <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#2ecc71', fontWeight: 600 }}>
                      {saveSuccessMessage}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
          <p className="summary-footer">Result for {termName}</p>
        </div>
      </div>
    </div>
  );
}
