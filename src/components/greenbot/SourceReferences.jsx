export default function SourceReferences({ sources = [] }) {
  if (!sources || sources.length === 0) return null

  return (
    <div className="greenbot-sources-wrap">
      <span style={{ fontSize: 10, color: '#354B32', opacity: 0.7, alignSelf: 'center' }}>
        Verified Sources:
      </span>
      {sources.map((s, idx) => (
        <a
          key={idx}
          href={s.url || '#/'}
          className="greenbot-source-pill"
          title={s.snippet || s.title}
        >
          📄 {s.title}
        </a>
      ))}
    </div>
  )
}
