// ============================================================
// client/src/components/LoadingSpinner.jsx
// ============================================================

const LoadingSpinner = ({ size = 'md', text = '' }) => {
  const spinnerClass = size === 'sm' ? 'spinner spinner-sm' : 'spinner';

  return (
    <div className="loading-center">
      <div className={spinnerClass}></div>
      {text && (
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{text}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
