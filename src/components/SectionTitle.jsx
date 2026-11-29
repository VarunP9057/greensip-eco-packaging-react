export default function SectionTitle({ title, subtitle }) {
  return (
    <div className="section-title">
      <div className="line-title"><span /><h2>{title}</h2><span /></div>
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
