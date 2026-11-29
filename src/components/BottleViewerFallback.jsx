import { useEffect, useRef, useState } from 'react'
import { CAPS, COLORS } from '../data/products.js'
import { photoFor } from '../data/photos.js'
import bottleFile from '../assets/cut/paper_bottle.png'

const bottlePhoto = photoFor('paper-bottle-photo') || bottleFile
// rough colour change for the photo view (the Design view is exact)
const TINT = { kraft: 'none', green: 'hue-rotate(80deg) saturate(1.15)', sand: 'saturate(.5) brightness(1.2)', blue: 'hue-rotate(180deg) saturate(1.3)', pink: 'hue-rotate(315deg) saturate(.95) brightness(1.15)' }

const R = 62, CX = 120
const rad = (d) => (d * Math.PI) / 180
const dark = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140
}
const BODY = 'M98 52h44v34c0 14 40 20 40 56v236c0 14-10 26-26 26H84c-16 0-26-12-26-26V142c0-36 40-42 40-56z'

// A bottle that spins: drag it, use the arrow keys, or press the buttons
export default function BottleViewerFallback({ cap, color, size, logo }) {
  const [angle, setAngle] = useState(0)
  const [auto, setAuto] = useState(true)
  const [mode, setMode] = useState('design')
  const drag = useRef(null)
  const capColor = CAPS.find((c) => c.value === cap)?.swatch || '#354B32'
  const body = COLORS.find((c) => c.value === color)?.swatch || '#F3EBDD'
  const ink = dark(body) ? '#F3EBDD' : '#354B32'
  const scale = size === '250 ml' ? 0.8 : size === '750 ml' ? 1.08 : 0.94

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf, last = performance.now()
    const tick = (t) => { setAngle((a) => (a + (t - last) * 0.03) % 360); last = t; raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [auto])

  const turn = (d) => { setAuto(false); setAngle((a) => (a + d + 360) % 360) }
  const onDown = (e) => { drag.current = { x: e.clientX, a: angle }; setAuto(false); e.currentTarget.setPointerCapture(e.pointerId) }
  const onMove = (e) => { if (drag.current) setAngle((drag.current.a - (e.clientX - drag.current.x) * 0.8 + 720) % 360) }
  const onKey = (e) => { if (e.key === 'ArrowLeft') turn(-15); if (e.key === 'ArrowRight') turn(15) }

  // draws something painted on the curved surface at azimuth `theta`
  const onSurface = (theta, y, node, key) => {
    const phi = rad(theta - angle), c = Math.cos(phi)
    if (c < 0.05) return null
    return <g key={key} transform={`translate(${CX + R * Math.sin(phi)} ${y}) scale(${c} 1)`} opacity={Math.min(1, c * 1.8)}>{node}</g>
  }
  const leaf = (s, fill) => <path transform={`translate(${-24 * s} ${-24 * s}) scale(${s})`} d="M6 42C6 20 20 6 44 4C44 28 30 42 8 42Z" fill={fill} />

  return (
    <div className="viewer">
      <div className="stage" tabIndex={0} role="img" aria-label="Rotating bottle. Drag or use the arrow keys to turn it."
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={() => { drag.current = null }} onKeyDown={onKey}>
        <span className="float f1" /><span className="float f2" /><span className="float f3" />
        <div className="pedestal" />
        {mode === 'photo' ? (
          <div className="photo-bottle" style={{ transform: `perspective(900px) rotateY(${Math.sin(rad(angle)) * 24}deg)` }}>
            <img src={bottlePhoto} alt="GreenSip paper bottle" draggable="false" style={{ height: 400 * scale, filter: TINT[color] || 'none' }} />
            {logo && <img className="photo-logo" src={logo} alt="" draggable="false" />}
          </div>
        ) : (
        <svg viewBox="0 0 240 440" style={{ height: 400 * scale }}>
          <defs>
            <linearGradient id="cyl" x1="0" x2="1">
              <stop offset="0" stopColor="#354B32" stopOpacity=".3" /><stop offset=".16" stopColor="#F3EBDD" stopOpacity=".35" />
              <stop offset=".42" stopColor="#F3EBDD" stopOpacity="0" /><stop offset=".82" stopColor="#354B32" stopOpacity=".2" /><stop offset="1" stopColor="#354B32" stopOpacity=".4" />
            </linearGradient>
            <filter id="grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch" />
              <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .15  0 0 0 0 .05  0 0 0 .55 0" />
            </filter>
            <clipPath id="bodyClip"><path d={BODY} /></clipPath>
          </defs>
          <ellipse cx="120" cy="414" rx="82" ry="11" fill="#354B32" opacity=".18" />
          <path d={BODY} fill={body} />
          <g clipPath="url(#bodyClip)"><rect x="50" y="40" width="140" height="380" filter="url(#grain)" opacity=".5" /></g>
          <path d={BODY} fill="url(#cyl)" />
          <g clipPath="url(#bodyClip)">
            <rect x="50" y="120" width="140" height="10" fill={capColor} opacity=".85" />
            {onSurface(0, 270, logo
              ? <image href={logo} x="-34" y="-34" width="68" height="68" preserveAspectRatio="xMidYMid meet" />
              : <><g transform="translate(0 -14)">{leaf(1, ink)}</g><text y="34" textAnchor="middle" fontSize="19" fontWeight="700" fill={ink} fontFamily="Inter, sans-serif">GreenSip</text></>, 'a')}
            {onSurface(120, 262, <text textAnchor="middle" fontSize="15" fontFamily="Fraunces, serif" fontWeight="700" fill={ink}><tspan x="0" y="-6">Go Green</tspan><tspan x="0" y="14">Go Paper!</tspan></text>, 'b')}
            {onSurface(240, 268, <><g transform="translate(0 -10)">{leaf(0.7, ink)}</g><text y="24" textAnchor="middle" fontSize="11" fontWeight="600" fill={ink} fontFamily="Inter, sans-serif">100% ECO</text></>, 'c')}
          </g>
          <path d="M70 150v230" stroke="#F3EBDD" strokeWidth="6" strokeLinecap="round" opacity=".25" />
          <rect x="92" y="14" width="56" height="44" rx="9" fill={capColor} />
          {Array.from({ length: 15 }, (_, i) => {
            const phi = rad(i * 24 - angle), c = Math.cos(phi)
            return c > 0.05 ? <line key={i} x1={CX + 27 * Math.sin(phi)} x2={CX + 27 * Math.sin(phi)} y1="20" y2="52" stroke="#354B32" strokeOpacity={0.25 * c} strokeWidth="2" /> : null
          })}
          <rect x="92" y="14" width="56" height="44" rx="9" fill="url(#cyl)" />
        </svg>
        )}
      </div>
      <div className="viewer-controls">
        <button type="button" className="chip" onClick={() => turn(-30)} aria-label="Rotate left">⟲ Left</button>
        <button type="button" className="chip" onClick={() => setAuto(!auto)} aria-pressed={auto}>{auto ? '⏸ Pause' : '▶ Spin'}</button>
        <button type="button" className="chip" onClick={() => turn(30)} aria-label="Rotate right">Right ⟳</button>
      </div>
      <p className="hint center">{mode === 'photo' ? 'Photo preview: colour is approximate. Use Design view for the exact cap, colour and logo.' : 'Drag the bottle to turn it'}</p>
    </div>
  )
}
