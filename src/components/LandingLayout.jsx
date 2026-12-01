export default function LandingLayout({
  children,
  buttonText,
  onNext,
  onBack,
  showBack = false,
  extraContent = null,
  currentStep = 1,
  totalSteps = 3,
}) {
  return (
    <div className="landing-container">
      <div className="landing-card">
        <div className="landing-top-bar">
          <div className="official-badge">Student Personal Project</div>
          <div className="wizard-steps" aria-label={`Step ${currentStep} of ${totalSteps}`}>
            {Array.from({ length: totalSteps }, (_, idx) => {
              const stepNum = idx + 1;
              const stateClass =
                stepNum < currentStep
                  ? 'is-done'
                  : stepNum === currentStep
                    ? 'is-active'
                    : '';
              return <span key={stepNum} className={`wizard-step-dot ${stateClass}`} />;
            })}
          </div>
        </div>

        <div className="icon-box">
          <img src="/logo.svg" alt="Grado ni Yano Logo" />
        </div>
        <h1 className="brand-title">
          Grado ni<span>Yano</span>
        </h1>
        <p className="brand-subtitle">
          A General Weighted Average Calculator for the <span>USePian</span> community.
        </p>

        {children}

        <div className="landing-actions">
          {showBack && (
            <button type="button" className="premium-button secondary" onClick={onBack}>
              ‹ PREVIOUS
            </button>
          )}
          <button type="button" className="premium-button" onClick={onNext}>
            {buttonText} ›
          </button>
        </div>

        {extraContent}

        <div className="landing-footer">
          <span className="footer-link-badge">Privacy First</span>
          <span className="footer-link-badge">USeP Grading</span>
        </div>
      </div>
    </div>
  );
}
