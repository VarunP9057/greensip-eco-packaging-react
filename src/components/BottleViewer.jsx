import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { CAPS, COLORS } from '../data/products.js'
import Fallback from './BottleViewerFallback.jsx'
import {
  buildRealisticProfile,
  createRealisticCap,
  paintRealisticKraftTexture,
  paintRealisticBump,
} from './realisticBottleModel.js'

const SIZE_SCALE = { '250 ml': 0.66, '500 ml': 0.78, '750 ml': 0.88, '1000 ml': 0.96 }
const lum = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
}

// Resampled spline profile for lathe geometry & texture mapping
function initProfile() {
  const pts = buildRealisticProfile()
  let total = 0
  for (let i = 1; i < pts.length; i++) {
    total += pts[i - 1].distanceTo(pts[i])
  }
  return { pts, L: total }
}

export const PROFILE = initProfile()

export function paintLabel(canvas, { color, ink, capColor, logoImg }) {
  paintRealisticKraftTexture(canvas, {
    color,
    ink,
    capColor,
    logoImg,
  })
}

export function paintEmboss(canvas) {
  paintRealisticBump(canvas)
}

// builds the scene: bottle, cap, lights, soft floor shadow, drag controls
export function createRig(renderer, { env = true } = {}) {
  const scene = new THREE.Scene()
  let pm
  if (env) {
    pm = new THREE.PMREMGenerator(renderer)
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
  }

  // Camera looking directly at center of bottle (scaled 0.78, y = 1.38)
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80)
  camera.position.set(0, 1.38, 8.2)
  camera.lookAt(0, 1.38, 0)
  scene.add(camera)

  // 3-point studio lighting
  const key = new THREE.DirectionalLight(0xfff5ee, 1.5)
  key.position.set(4, 5, 4)
  camera.add(key)
  const rim = new THREE.DirectionalLight(0xe4efe8, 0.9)
  rim.position.set(-5, 2, 4)
  camera.add(rim)
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cfbd, 0.6))

  // Soft floor shadow discs
  const glowCanvas = (stops) => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const x = c.getContext('2d')
    const r = x.createRadialGradient(128, 128, 0, 128, 128, 128)
    stops.forEach(([o, col]) => r.addColorStop(o, col))
    x.fillStyle = r
    x.fillRect(0, 0, 256, 256)
    return c
  }
  const disc = (stops, radius, y) => {
    const t = new THREE.CanvasTexture(glowCanvas(stops))
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(radius, 64),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
    )
    m.rotation.x = -Math.PI / 2
    m.position.y = y
    scene.add(m)
    return m
  }
  const floor = disc(
    [[0, 'rgba(243,235,221,.95)'], [0.6, 'rgba(243,235,221,.4)'], [1, 'rgba(243,235,221,0)']],
    3.2,
    0.001
  )
  const soft = disc(
    [[0, 'rgba(53,75,50,.38)'], [0.42, 'rgba(53,75,50,.14)'], [1, 'rgba(53,75,50,0)']],
    1.75,
    0.003
  )

  const W = 2048
  const H = 1024
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8

  const ec = document.createElement('canvas')
  ec.width = ec.height = 1024
  paintEmboss(ec)
  const bump = new THREE.CanvasTexture(ec)
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping
  bump.repeat.set(2, 1.75)
  bump.anisotropy = 8

  // Body Material
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map,
    bumpMap: bump,
    bumpScale: 0.5,
    roughness: 0.86,
    metalness: 0.0,
    sheen: 0.55,
    sheenRoughness: 0.65,
    sheenColor: new THREE.Color('#F3EBDD'),
    envMapIntensity: 0.5,
  })
  const bodyGeo = new THREE.LatheGeometry(PROFILE.pts, 180)
  const body = new THREE.Mesh(bodyGeo, bodyMat)
  body.rotation.y = Math.PI

  // Realistic Cap
  const { capGroup, capMesh, capMat, trimMesh } = createRealisticCap({
    color: '#354B32',
    material: 'matte',
  })

  const bottle = new THREE.Group()
  bottle.add(body, capGroup)
  bottle.scale.set(0.78, 0.78, 0.78)
  scene.add(bottle)

  const controls = new OrbitControls(camera, renderer.domElement)
  Object.assign(controls, {
    enablePan: false,
    enableZoom: false,
    enableDamping: true,
    dampingFactor: 0.08,
    autoRotate: true,
    autoRotateSpeed: 2.0,
    minPolarAngle: 1.25,
    maxPolarAngle: 1.7,
  })
  controls.target.set(0, 1.38, 0)

  const dispose = () => {
    controls.dispose()
    pm?.dispose()
    ;[bodyMat, capMat, trimMesh.material, floor.material, soft.material].forEach((m) => m.dispose())
    ;[bodyGeo, capMesh.geometry, trimMesh.geometry, floor.geometry, soft.geometry].forEach((x) => x.dispose())
    ;[map, bump, floor.material.map, soft.material.map].forEach((t) => t.dispose())
  }
  return { scene, camera, controls, bottle, canvas, map, bodyMat, capMat, capGroup, dispose }
}

// updates colours, cap, size and logo
export function applyProps(rig, { cap, color, size, logo }) {
  const body = COLORS.find((x) => x.value === color)?.swatch || '#F3EBDD'
  const capC = CAPS.find((x) => x.value === cap)?.swatch || '#354B32'
  const draw = (img) => {
    paintLabel(rig.canvas, {
      color: body,
      ink: lum(body) < 140 ? '#F3EBDD' : '#354B32',
      capColor: capC,
      logoImg: img,
    })
    rig.map.needsUpdate = true
  }
  if (logo) {
    const img = new Image()
    img.onload = () => draw(img)
    img.src = logo
  } else {
    draw(null)
  }
  rig.capMat.color.set(capC)
  rig.capMat.metalness = cap === 'silver' ? 0.85 : 0.04
  rig.capMat.roughness = cap === 'silver' ? 0.28 : 0.64
  rig.capMat.clearcoat = cap === 'silver' ? 0.2 : 0.0
  const s = SIZE_SCALE[size] || 0.78
  rig.bottle.scale.set(s, s, s)
}

function Bottle3D({ cap, color, size, logo, onFail }) {
  const mount = useRef(null)
  const R = useRef(null)
  const props = useRef({ cap, color, size, logo })
  const [spin, setSpin] = useState(true)
  props.current = { cap, color, size, logo }

  useEffect(() => {
    let renderer, cleanup
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      onFail()
      return undefined
    }
    const el = mount.current
    try {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.08
      el.appendChild(renderer.domElement)
      const rig = createRig(renderer)
      R.current = rig
      renderer.domElement.style.touchAction = 'pan-y'
      renderer.domElement.style.cursor = 'grab'
      renderer.domElement.style.width = '100%'
      renderer.domElement.style.height = '100%'

      const resize = () => {
        const w = el.clientWidth
        const h = el.clientHeight
        renderer.setSize(w, h)
        rig.camera.aspect = w / h
        rig.camera.updateProjectionMatrix()
      }
      const ro = new ResizeObserver(resize)
      ro.observe(el)
      resize()

      let raf
      let nudge = 0
      const loop = () => {
        raf = requestAnimationFrame(loop)
        if (nudge) {
          const d = nudge * 0.12
          rig.bottle.rotation.y += d
          nudge -= d
          if (Math.abs(nudge) < 0.002) nudge = 0
        }
        rig.controls.update()
        renderer.render(rig.scene, rig.camera)
      }
      rig.nudge = (a) => {
        nudge += a
      }
      applyProps(rig, props.current)
      document.fonts?.ready.then(() => R.current && applyProps(R.current, props.current))
      loop()

      cleanup = () => {
        cancelAnimationFrame(raf)
        ro.disconnect()
        rig.dispose()
        renderer.dispose()
        if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
        R.current = null
      }
    } catch (e) {
      console.error(e)
      renderer.dispose()
      onFail()
    }
    return cleanup
  }, []) // eslint-disable-line

  useEffect(() => {
    if (R.current) applyProps(R.current, { cap, color, size, logo })
  }, [cap, color, size, logo])

  useEffect(() => {
    if (R.current) R.current.controls.autoRotate = spin
  }, [spin])

  return (
    <div className="viewer">
      <div className="stage stage3d">
        <span className="float f1" />
        <span className="float f2" />
        <span className="float f3" />
        <div className="three-mount" ref={mount} role="img" aria-label="3D paper bottle you can turn by dragging" />
      </div>
      <div className="viewer-controls">
        <button
          type="button"
          className={`vbtn ${spin ? 'active' : ''}`}
          onClick={() => setSpin((s) => !s)}
          aria-pressed={spin}
        >
          {spin ? 'Pause rotation' : 'Auto-rotate'}
        </button>
        <button type="button" className="vbtn" onClick={() => R.current?.nudge(-0.5)} aria-label="Turn bottle left">
          ↺ Left
        </button>
        <button type="button" className="vbtn" onClick={() => R.current?.nudge(0.5)} aria-label="Turn bottle right">
          Right ↻
        </button>
      </div>
    </div>
  )
}

export default function BottleViewer(props) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Fallback {...props} />
  return <Bottle3D {...props} onFail={() => setFailed(true)} />
}
