export default function ErrorMessage({ error, onRetry }) {
  return (
    <div style={{ background: '#FAF6EE', border: '1px solid #354B32', borderRadius: 10, padding: '10px 14px', fontSize: 12.5, color: '#354B32' }}>
      <p style={{ margin: '0 0 6px' }}>{error || 'Something went wrong. Please check connection.'}</p>
      {onRetry && (
        <button onClick={onRetry} style={{ background: '#354B32', color: '#F3EBDD', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>
          Retry
        </button>
      )}
    </div>
  )
}
