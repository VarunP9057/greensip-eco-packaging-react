import { photoFor } from '../data/photos.js'

// Two-colour palette: Warm Beige (#F3EBDD) and Forest Green (#354B32)
const Defs = ({ id, opacity1 = 1, opacity2 = 0.6 }) => (
  <linearGradient id={id} x1="0" x2="1">
    <stop offset="0" stopColor="#354B32" stopOpacity={opacity1} />
    <stop offset="0.5" stopColor="#354B32" stopOpacity={opacity2} />
    <stop offset="1" stopColor="#354B32" stopOpacity={opacity1} />
  </linearGradient>
)
const shadow = <ellipse cx="60" cy="132" rx="34" ry="5" fill="#354B32" opacity=".16" />

const ART = {
  'paper-cup': (
    <>
      <defs><Defs id="pcg" opacity1={0.85} opacity2={0.5} /></defs>
      {shadow}
      <path d="M30 40L90 40L82 124Q60 132 38 124Z" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      <path d="M33 66L87 66L85 96L35 96Z" fill="#354B32" opacity=".12" />
      <path transform="translate(50 68) scale(.4)" d="M6 42C6 20 20 6 44 4C44 28 30 42 8 42Z" fill="#354B32" />
      <rect x="26" y="28" width="68" height="14" rx="7" fill="#F3EBDD" stroke="#354B32" strokeWidth="1.5" />
      <rect x="34" y="17" width="52" height="13" rx="6" fill="#354B32" />
    </>
  ),
  'paper-straw': (
    <>
      <g transform="rotate(16 60 70)">
        <rect x="46" y="8" width="11" height="124" rx="5.5" fill="#F3EBDD" stroke="#354B32" strokeWidth="1.5" />
      </g>
      <g transform="rotate(-10 60 70)">
        <rect x="66" y="8" width="11" height="124" rx="5.5" fill="#354B32" />
      </g>
    </>
  ),
  'glass-straw': (
    <>
      <g transform="rotate(14 60 70)">
        <rect x="46" y="8" width="10" height="124" rx="5" fill="#F3EBDD" stroke="#354B32" strokeWidth="1.5" />
        <rect x="49" y="14" width="2" height="108" fill="#354B32" opacity=".2" />
      </g>
      <g transform="rotate(-9 60 70)">
        <rect x="66" y="8" width="10" height="124" rx="5" fill="#F3EBDD" stroke="#354B32" strokeWidth="1.5" />
        <rect x="69" y="14" width="2" height="108" fill="#354B32" opacity=".2" />
      </g>
    </>
  ),
  'edible-spoon': (
    <>
      <g transform="rotate(-18 60 70)">
        <ellipse cx="60" cy="34" rx="19" ry="25" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
        <rect x="54.5" y="52" width="11" height="78" rx="5.5" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      </g>
    </>
  ),
  'edible-straw': (
    <>
      <g transform="rotate(14 60 70)">
        <rect x="46" y="10" width="12" height="120" rx="6" fill="#F3EBDD" stroke="#354B32" strokeWidth="1.5" />
      </g>
      <g transform="rotate(-10 60 70)">
        <rect x="66" y="10" width="12" height="120" rx="6" fill="#354B32" />
      </g>
    </>
  ),
  'edible-bowl': (
    <>
      {shadow}
      <path d="M12 70Q60 156 108 70Z" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      <ellipse cx="60" cy="70" rx="48" ry="11" fill="#354B32" opacity=".2" />
    </>
  ),
  'glass-brush': (
    <>
      <rect x="54" y="62" width="12" height="68" rx="6" fill="#354B32" />
      <rect x="46" y="12" width="28" height="56" rx="12" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
    </>
  ),
  'glass-infuser': (
    <>
      {shadow}
      <rect x="38" y="28" width="44" height="102" rx="14" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      <rect x="44" y="10" width="32" height="20" rx="5" fill="#354B32" />
    </>
  ),
  'glass-lid': (
    <>
      {shadow}
      <rect x="20" y="62" width="80" height="26" rx="6" fill="#354B32" />
      <ellipse cx="60" cy="62" rx="40" ry="12" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
    </>
  ),
  'glass-sleeve': (
    <>
      {shadow}
      <rect x="44" y="10" width="32" height="30" rx="6" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      <rect x="30" y="34" width="60" height="96" rx="18" fill="#354B32" />
    </>
  ),
  'glass-jar': (
    <>
      {shadow}
      <rect x="26" y="36" width="68" height="94" rx="14" fill="#F3EBDD" stroke="#354B32" strokeWidth="2" />
      <rect x="24" y="20" width="72" height="20" rx="6" fill="#354B32" />
    </>
  ),
}

export default function ProductArt({ name, label }) {
  const photo = photoFor(name)
  if (photo) return <img className="art photo" src={photo} alt={label || name} />
  return <svg className="art" viewBox="0 0 120 140" role="img" aria-label={label || name}>{ART[name]}</svg>
}
