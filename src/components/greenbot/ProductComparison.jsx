export default function ProductComparison({ comparison }) {
  if (!comparison || !comparison.rows) return null

  return (
    <div className="greenbot-comparison-card">
      {comparison.title && (
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 13 }}>
          {comparison.title}
        </div>
      )}
      <table className="greenbot-comparison-table">
        <thead>
          <tr>
            {comparison.headers?.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {comparison.rows?.map((r, i) => (
            <tr key={i}>
              <td style={{ fontWeight: 600 }}>{r.feature}</td>
              <td>{r.val1}</td>
              <td>{r.val2}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
