import { Link } from 'react-router-dom'

// Shows a banner picture with real clickable buttons placed on top of it.
// spots: [{ label, x1, y1, x2, y2 (pixels of the picture), to or onClick }]
export default function ImageHotspots({ src, alt, w, h, spots = [], className = '' }) {
  return (
    <div className={`hs ${className}`}>
      <img src={src} alt={alt} width={w} height={h} />
      {spots.map((s) => {
        const st = { left: `${(s.x1 / w) * 100}%`, top: `${(s.y1 / h) * 100}%`, width: `${((s.x2 - s.x1) / w) * 100}%`, height: `${((s.y2 - s.y1) / h) * 100}%` }
        return s.to
          ? <Link key={s.label} to={s.to} aria-label={s.label} className="spot" style={st} />
          : <button key={s.label} type="button" aria-label={s.label} className="spot" style={st} onClick={s.onClick} />
      })}
    </div>
  )
}
