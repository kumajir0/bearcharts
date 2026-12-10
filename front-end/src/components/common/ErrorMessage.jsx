// A failed request: what went wrong, and a retry button when it helps.
export default function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="error-box" role="alert">
      <p>{error.message || 'Something went wrong. Please try again.'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}
