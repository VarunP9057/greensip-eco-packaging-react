import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import gsap from 'gsap'
import { useOrders } from '../context/OrdersContext.jsx'
import { api } from '../api/client.js'
import { formatINR } from '../data/pricing.js'
import {
  buildRealisticProfile,
  createRealisticCap,
  paintRealisticBump,
} from '../components/realisticBottleModel.js'
import { LeafLogo, ShieldIcon, CartIcon, UploadIcon, ArrowIcon, CheckIcon } from '../components/Icons.jsx'

// 1. Color Palette Options
const COLOR_PALETTE = [
  { id: 'beige', name: 'Warm Beige', hex: '#D8C7B0', type: 'paper' },
  { id: 'wood-oak', name: 'Nordic Oak', hex: '#C8A97E', type: 'wood' },
  { id: 'wood-walnut', name: 'Smoked Walnut', hex: '#6B4A34', type: 'wood' },
  { id: 'forest-green', name: 'Forest Green', hex: '#354F35', type: 'matte' },
  { id: 'charcoal', name: 'Charcoal Black', hex: '#2E352F', type: 'mineral' },
  { id: 'sand', name: 'Desert Sand', hex: '#DECDB6', type: 'earth' },
  { id: 'terracotta', name: 'Baked Terracotta', hex: '#A75D43', type: 'earth' },
  { id: 'wood-birch', name: 'Pale Birch', hex: '#E8DBC5', type: 'wood' },
  { id: 'ocean-blue', name: 'Ocean Blue', hex: '#4A6B82', type: 'mineral' },
  { id: 'lavender', name: 'Lavender', hex: '#B5A8C5', type: 'mineral' },
]

// 2. Paint Finishes
const PAINT_FINISHES = [
  { id: 'matte', name: 'Matte', extra: 0, desc: 'Soft-touch velvet finish' },
  { id: 'glossy', name: 'Glossy', extra: 20, desc: 'High-clarity protective gloss' },
  { id: 'metallic', name: 'Metallic', extra: 30, desc: 'Brushed mineral metallic sheen' },
  { id: 'gradient', name: 'Gradient', extra: 35, desc: 'Dual-tone vertical ombre' },
  { id: 'two-tone', name: 'Two-Tone', extra: 40, desc: 'Distinct split color block' },
  { id: 'pearl', name: 'Pearl', extra: 35, desc: 'Luminescent iridescent luster' },
]

// 3. Cap & Closure Options (with V2 pictures)
const CAP_OPTIONS = [
  { id: 'bamboo', name: 'Bamboo Wood', img: '/studio_assets/cap_bamboo_v2.png', hex: '#C8A97E', extra: 0 },
  { id: 'cork', name: 'Cork', img: '/studio_assets/cap_cork_v2.png', hex: '#BC9E76', extra: 0 },
  { id: 'green', name: 'Matte Green', img: '/studio_assets/cap_green_v2.png', hex: '#354F35', extra: 0 },
  { id: 'black', name: 'Black Screw Cap', img: '/studio_assets/cap_black_v2.png', hex: '#222222', extra: 0 },
  { id: 'fliptop', name: 'Flip-Top', img: '/studio_assets/cap_fliptop_v2.png', hex: '#354F35', extra: 25 },
  { id: 'wood', name: 'Premium Wood', img: '/studio_assets/cap_wood_v2.png', hex: '#6B4A34', extra: 35 },
]

// 4. Artwork Categories & Presets (with artwork images)
const ARTWORK_CATEGORIES = ['Mountains', 'Nature', 'Floral', 'Abstract', 'Minimal', 'AI Art', 'Custom Upload']

const ARTWORK_PRESETS = [
  { id: 'mountains', category: 'Mountains', name: 'Mountain Peaks', img: '/studio_assets/art_mountains.png' },
  { id: 'forest', category: 'Nature', name: 'Pine Forest', img: '/studio_assets/art_forest.png' },
  { id: 'sunset', category: 'Mountains', name: 'Sunset Horizon', img: '/studio_assets/art_sunset.png' },
  { id: 'trees', category: 'Nature', name: 'Tall Evergreens', img: '/studio_assets/art_trees.png' },
  { id: 'waves', category: 'Abstract', name: 'Ocean Waves', img: '/studio_assets/art_waves.png' },
  { id: 'leaves', category: 'Nature', name: 'Botanical Leaves', img: '/studio_assets/art_leaves.png' },
  { id: 'minimal-heart', category: 'Minimal', name: 'Minimal Heart', img: '/studio_assets/art_more.png' },
]

// 5. Surface & Tactile Finishes (with V2 pictures)
const SURFACE_FINISHES = [
  { id: 'ribbed', name: 'Tactile Kraft Ribbed', img: '/studio_assets/finish_ribbed_v2.png', extra: 0 },
  { id: 'smooth', name: 'Smooth Velvet Satin', img: '/studio_assets/finish_velvet_v2.png', extra: 0 },
  { id: 'botanical', name: 'Botanical Flecked', img: '/studio_assets/finish_flecked_v2.png', extra: 15 },
  { id: 'earth', name: 'Raw Deep Earth Pressed', img: '/studio_assets/finish_earth_v2.png', extra: 10 },
  { id: 'softtouch', name: 'Soft-Touch Finish', img: '/studio_assets/finish_softtouch_v2.png', extra: 20 },
]

// 6. Font Options
const FONT_OPTIONS = [
  { id: 'poppins', name: 'Poppins', font: 'Poppins, sans-serif' },
  { id: 'pacifico', name: 'Pacifico Script', font: 'Pacifico, cursive' },
  { id: 'fraunces', name: 'Editorial Serif', font: 'Fraunces, Georgia, serif' },
  { id: 'inter', name: 'Modern Sans', font: 'Inter, sans-serif' },
]

// 7. Packaging & Accessories Options (with V2 pictures)
const PACKAGING_OPTIONS = [
  { id: 'giftbox', name: 'Gift Box', img: '/studio_assets/pkg_giftbox_v2.png', extra: 99 },
  { id: 'sleeve', name: 'Cotton Carry Sleeve', img: '/studio_assets/pkg_sleeve_v2.png', extra: 49 },
  { id: 'giftnote', name: 'Personal Gift Note', img: '/studio_assets/pkg_giftnote_v2.png', extra: 29 },
  { id: 'giftwrap', name: 'Eco Gift Wrap', img: '/studio_assets/pkg_giftwrap_v2.png', extra: 39 },
]

export default function BottleStudio() {
  const { addToCart, notify } = useOrders()
  const [searchParams] = useSearchParams()

  // Base Product & Capacity
  const [productType, setProductType] = useState('paper') // 'paper' | 'glass'
  const [capacity, setCapacity] = useState('500 ml') // '250 ml' | '500 ml' | '750 ml'

  // Color & Paint
  const [colorId, setColorId] = useState('beige')
  const [customHex, setCustomHex] = useState('')
  const [paintFinish, setPaintFinish] = useState('matte')
  const [secondaryColor, setSecondaryColor] = useState('#D1BEA8') // for two-tone

  // Cap & Closure
  const [capId, setCapId] = useState('bamboo')

  // Artwork & Painting Studio
  const [artCategory, setArtCategory] = useState('Mountains')
  const [selectedArtwork, setSelectedArtwork] = useState('mountains')
  const [artworkColor, setArtworkColor] = useState('white') // 'white' | 'gold' | 'black' | 'green'
  const [artworkScale, setArtworkScale] = useState(1.0)
  const [artworkPosY, setArtworkPosY] = useState(0) // offset
  const [artworkOpacity, setArtworkOpacity] = useState(1.0)
  const [customArtworkImg, setCustomArtworkImg] = useState('')

  // Surface & Tactile Finish
  const [surfaceFinish, setSurfaceFinish] = useState('ribbed')

  // Personalization Studio
  const [customName, setCustomName] = useState('Varun')
  const [fontChoice, setFontChoice] = useState('poppins')
  const [placement, setPlacement] = useState('center') // 'center' | 'upper' | 'lower' | 'vertical'
  const [isBold, setIsBold] = useState(true)
  const [isItalic, setIsItalic] = useState(false)
  const [textAlignment, setTextAlignment] = useState('center')
  const [nameColor, setNameColor] = useState('#FFFFFF')
  const [customLogo, setCustomLogo] = useState('')
  const [customMessage, setCustomMessage] = useState('')

  // Packaging & Accessories (Multi-select)
  const [selectedPackaging, setSelectedPackaging] = useState(['giftbox'])

  // Viewport Angle Presets
  const [activeAngle, setActiveAngle] = useState('front')

  // AI Prompt State
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiDesignStory, setAiDesignStory] = useState('')
  const [aiArtPrompt, setAiArtPrompt] = useState('Lotus flower emblem')
  const [aiArtLoading, setAiArtLoading] = useState(false)

  // 3D Three.js Rig
  const mountRef = useRef(null)
  const rigRef = useRef(null)
  const [spin, setSpin] = useState(true)
  const [savingDesign, setSavingDesign] = useState(false)

  // Current active body hex color
  const activeColorHex = customHex || (COLOR_PALETTE.find((c) => c.id === colorId)?.hex || '#354F35')

  // Dynamic Live Price Calculation
  const basePrice = productType === 'paper' ? (capacity === '250 ml' ? 749 : capacity === '500 ml' ? 849 : 949) : (capacity === '250 ml' ? 899 : capacity === '500 ml' ? 999 : 1099)
  const paintExtra = PAINT_FINISHES.find((p) => p.id === paintFinish)?.extra || 0
  const capExtra = CAP_OPTIONS.find((c) => c.id === capId)?.extra || 0
  const finishExtra = SURFACE_FINISHES.find((f) => f.id === surfaceFinish)?.extra || 0
  const artworkExtra = selectedArtwork ? 30 : 0
  const nameExtra = customName.trim() ? 0 : 0
  const logoExtra = customLogo ? 50 : 0
  const packExtras = selectedPackaging.reduce((sum, pkgId) => {
    const pkg = PACKAGING_OPTIONS.find((p) => p.id === pkgId)
    return sum + (pkg?.extra || 0)
  }, 0)

  const totalPrice = basePrice + paintExtra + capExtra + finishExtra + artworkExtra + nameExtra + logoExtra + packExtras
  const mrpPrice = totalPrice + 150

  // Paint dynamic canvas label onto 3D bottle
  const updateLabelTexture = (canvas) => {
    const W = canvas.width
    const H = canvas.height
    const ctx = canvas.getContext('2d')

    // 1. Paint Base Body & Finish
    if (paintFinish === 'two-tone') {
      ctx.fillStyle = activeColorHex
      ctx.fillRect(0, 0, W, H * 0.52)
      ctx.fillStyle = secondaryColor
      ctx.fillRect(0, H * 0.52, W, H * 0.48)
    } else if (paintFinish === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, 0, H)
      grad.addColorStop(0, activeColorHex)
      grad.addColorStop(1, '#1A291A')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)
    } else {
      ctx.fillStyle = activeColorHex
      ctx.fillRect(0, 0, W, H)
    }

    // Wood Grain Texture if wood color chosen
    if (colorId.startsWith('wood-')) {
      const isWalnut = colorId === 'wood-walnut'
      const isBirch = colorId === 'wood-birch'
      const grainDark = isWalnut ? 'rgba(35, 18, 10, 0.45)' : isBirch ? 'rgba(150, 120, 85, 0.28)' : 'rgba(90, 55, 25, 0.35)'
      const ringLight = isWalnut ? 'rgba(140, 90, 60, 0.3)' : isBirch ? 'rgba(255, 250, 240, 0.35)' : 'rgba(235, 205, 160, 0.35)'

      for (let i = 0; i < 90; i++) {
        const xCenter = (i / 90) * W
        ctx.beginPath()
        ctx.strokeStyle = i % 2 === 0 ? grainDark : ringLight
        ctx.lineWidth = 1.5 + Math.random() * 2.5
        ctx.moveTo(xCenter, 0)
        for (let y = 0; y <= H; y += 40) {
          const wave = Math.sin(y * 0.008 + i * 0.4) * 24 + Math.cos(y * 0.015) * 12
          ctx.lineTo(xCenter + wave, y)
        }
        ctx.stroke()
      }
    } else {
      // Natural plant fiber specks
      for (let i = 0; i < 20000; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)'
        const s = 0.6 + Math.random() * 1.5
        ctx.fillRect(Math.random() * W, Math.random() * H, s, s)
      }
    }

    // Cap neck accent band
    const chosenCapHex = CAP_OPTIONS.find((c) => c.id === capId)?.hex || '#C8A97E'
    ctx.fillStyle = chosenCapHex
    ctx.globalAlpha = 0.9
    ctx.fillRect(0, H * 0.28, W, H * 0.04)
    ctx.globalAlpha = 1.0

    const yc = H * 0.58
    ctx.textAlign = 'center'

    // 2. Render Artwork (Mountains, Forest, Sunset, etc.)
    const artSrc = customArtworkImg || ARTWORK_PRESETS.find((a) => a.id === selectedArtwork)?.img
    if (artSrc) {
      const artImg = new Image()
      artImg.onload = () => {
        ctx.save()
        ctx.globalAlpha = artworkOpacity
        const artW = 280 * artworkScale
        const artH = 220 * artworkScale
        const posX = W * 0.5
        const posY = yc + 90 + artworkPosY
        ctx.drawImage(artImg, posX - artW / 2, posY - artH / 2, artW, artH)
        ctx.restore()
        if (rigRef.current?.map) rigRef.current.map.needsUpdate = true
      }
      artImg.src = artSrc
    }

    // 3. Render Custom Logo if uploaded
    if (customLogo) {
      const logoImg = new Image()
      logoImg.onload = () => {
        const maxSz = 260
        const k = Math.min(maxSz / logoImg.width, maxSz / logoImg.height)
        ctx.drawImage(logoImg, W * 0.5 - (logoImg.width * k) / 2, yc - 140 - (logoImg.height * k) / 2, logoImg.width * k, logoImg.height * k)
        if (rigRef.current?.map) rigRef.current.map.needsUpdate = true
      }
      logoImg.src = customLogo
    } else {
      // Botanical Leaf Emblem above name
      ctx.save()
      const s = 3.2
      ctx.translate(W * 0.5 - 24 * s, yc - 90 - 24 * s)
      ctx.scale(s, s)
      ctx.beginPath()
      ctx.moveTo(6, 42)
      ctx.bezierCurveTo(6, 20, 20, 6, 44, 4)
      ctx.bezierCurveTo(44, 28, 30, 42, 8, 42)
      ctx.closePath()
      ctx.fillStyle = nameColor
      ctx.fill()
      ctx.restore()
    }

    // 4. Render Personalized Name
    if (customName.trim()) {
      ctx.save()
      const activeFont = FONT_OPTIONS.find((f) => f.id === fontChoice)?.font || 'Poppins, sans-serif'
      const fontStylePrefix = `${isItalic ? 'italic ' : ''}${isBold ? '600 ' : '400 '}`
      ctx.font = `${fontStylePrefix}82px ${activeFont}`
      ctx.fillStyle = nameColor

      let textY = yc - 20
      if (placement === 'upper') textY = yc - 120
      if (placement === 'lower') textY = yc + 180

      ctx.fillText(customName, W * 0.5, textY)

      if (customMessage.trim()) {
        ctx.font = '500 28px Inter, sans-serif'
        ctx.fillStyle = nameColor
        ctx.globalAlpha = 0.85
        ctx.fillText(`“${customMessage}”`, W * 0.5, textY + 54)
        ctx.globalAlpha = 1.0
      }
      ctx.restore()
    }
  }

  // Initialize Three.js Scene
  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      return
    }

    const w = el.clientWidth || 500
    const h = el.clientHeight || 500
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(w, h, true)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const pm = new THREE.PMREMGenerator(renderer)
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture

    const targetY = 0.98
    const camera = new THREE.PerspectiveCamera(24, w / h, 0.1, 80)
    camera.position.set(0, targetY, 8.5)
    camera.lookAt(0, targetY, 0)
    scene.add(camera)

    // Studio Lights
    const key = new THREE.DirectionalLight(0xfff5ee, 1.5)
    key.position.set(4, 5, 4)
    camera.add(key)
    const rim = new THREE.DirectionalLight(0xe4efe8, 0.9)
    rim.position.set(-5, 2, 4)
    camera.add(rim)
    scene.add(new THREE.HemisphereLight(0xffffff, 0xd8cfbd, 0.6))

    // Canvas Texture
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
    paintRealisticBump(ec)
    const bump = new THREE.CanvasTexture(ec)
    bump.wrapS = bump.wrapT = THREE.RepeatWrapping
    bump.repeat.set(2, 1.75)
    bump.anisotropy = 8

    const bodyMat = new THREE.MeshPhysicalMaterial({
      map,
      bumpMap: bump,
      bumpScale: 0.5,
      roughness: 0.86,
      metalness: 0,
      sheen: 0.55,
      sheenColor: new THREE.Color('#354F35'),
    })

    // Sculpted bottle geometry with origami facet creases
    const bodyPts = buildRealisticProfile()
    const bodyGeo = new THREE.LatheGeometry(bodyPts, 180)
    const pos = bodyGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i)
      if (y > 0.25 && y < 2.85) {
        const x = pos.getX(i)
        const z = pos.getZ(i)
        const angle = Math.atan2(z, x)
        const r = Math.hypot(x, z)
        const spiralPhase = angle * 2.0 + y * 0.85
        const facetMod = 1.0 + 0.042 * Math.sin(spiralPhase)
        pos.setX(i, (x / r) * r * facetMod)
        pos.setZ(i, (z / r) * r * facetMod)
      }
    }
    bodyGeo.computeVertexNormals()

    const body = new THREE.Mesh(bodyGeo, bodyMat)
    body.rotation.y = Math.PI

    // Cap
    const { capGroup, capMesh, capMat, trimMesh } = createRealisticCap({
      color: '#C8A97E',
      material: 'bamboo',
    })

    const bottle = new THREE.Group()
    bottle.add(body, capGroup)
    bottle.scale.set(0.58, 0.58, 0.58)
    scene.add(bottle)

    const controls = new OrbitControls(camera, renderer.domElement)
    Object.assign(controls, {
      enablePan: false,
      enableZoom: true,
      enableDamping: true,
      dampingFactor: 0.08,
      autoRotate: true,
      autoRotateSpeed: 1.8,
      minPolarAngle: 1.25,
      maxPolarAngle: 1.7,
    })
    controls.target.set(0, targetY, 0)

    rigRef.current = {
      scene,
      camera,
      controls,
      bottle,
      bodyMat,
      capMat,
      trimMesh,
      canvas,
      map,
    }

    let raf
    const loop = () => {
      raf = requestAnimationFrame(loop)
      controls.update()
      renderer.render(scene, camera)
    }
    loop()

    const updateStageSize = (rw, rh) => {
      if (!rw || !rh) return
      camera.aspect = rw / rh
      camera.updateProjectionMatrix()
      renderer.setSize(rw, rh, true)
    }

    const handleResize = () => {
      if (!el) return
      updateStageSize(el.clientWidth, el.clientHeight)
    }
    window.addEventListener('resize', handleResize)

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const cr = entry.contentRect
          if (cr.width > 0 && cr.height > 0) {
            updateStageSize(cr.width, cr.height)
          }
        }
      })
      ro.observe(el)
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
      if (ro) ro.disconnect()
      controls.dispose()
      pm.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement)
    }
  }, [])

  // Update materials when options change
  useEffect(() => {
    if (!rigRef.current) return
    const { canvas, map, capMat, bottle, bodyMat } = rigRef.current

    updateLabelTexture(canvas)
    map.needsUpdate = true

    // Cap Finish
    const chosenCap = CAP_OPTIONS.find((c) => c.id === capId)
    const capHex = chosenCap?.hex || '#C8A97E'

    if (capId === 'bamboo' || capId === 'wood') {
      capMat.color.set(capHex)
      capMat.metalness = 0.02
      capMat.roughness = 0.65
      capMat.clearcoat = 0.0
    } else if (capId === 'cork') {
      capMat.color.set('#BC9E76')
      capMat.metalness = 0.01
      capMat.roughness = 0.85
      capMat.clearcoat = 0.0
    } else if (capId === 'black') {
      capMat.color.set('#222222')
      capMat.metalness = 0.06
      capMat.roughness = 0.62
      capMat.clearcoat = 0.0
    } else {
      capMat.color.set(capHex)
      capMat.metalness = 0.04
      capMat.roughness = 0.64
      capMat.clearcoat = 0.0
    }

    // Bottle Scale
    const scale = capacity === '250 ml' ? 0.48 : capacity === '750 ml' ? 0.66 : 0.58
    bottle.scale.set(scale, scale, scale)

    // Paint Finish Shading
    if (productType === 'glass') {
      bodyMat.roughness = 0.15
      bodyMat.metalness = 0.05
      bodyMat.clearcoat = 0.95
      bodyMat.transmission = 0.85
    } else if (paintFinish === 'metallic') {
      bodyMat.roughness = 0.38
      bodyMat.metalness = 0.65
      bodyMat.clearcoat = 0.4
      bodyMat.transmission = 0
    } else if (paintFinish === 'glossy') {
      bodyMat.roughness = 0.22
      bodyMat.metalness = 0.05
      bodyMat.clearcoat = 0.85
      bodyMat.transmission = 0
    } else if (paintFinish === 'pearl') {
      bodyMat.roughness = 0.35
      bodyMat.metalness = 0.3
      bodyMat.clearcoat = 0.6
      bodyMat.transmission = 0
    } else {
      // Matte / Tactile
      bodyMat.roughness = surfaceFinish === 'smooth' ? 0.72 : 0.88
      bodyMat.metalness = 0
      bodyMat.clearcoat = 0
      bodyMat.transmission = 0
    }
  }, [
    colorId,
    customHex,
    paintFinish,
    secondaryColor,
    capId,
    capacity,
    productType,
    selectedArtwork,
    artworkScale,
    artworkPosY,
    artworkOpacity,
    customArtworkImg,
    surfaceFinish,
    customName,
    fontChoice,
    placement,
    isBold,
    isItalic,
    nameColor,
    customLogo,
    customMessage,
  ])

  // Spin toggle
  useEffect(() => {
    if (rigRef.current?.controls) {
      rigRef.current.controls.autoRotate = spin
    }
  }, [spin])

  // Angle Presets
  const handleAnglePreset = (angleKey) => {
    setActiveAngle(angleKey)
    if (!rigRef.current) return
    const { bottle, camera, controls } = rigRef.current
    setSpin(false)
    controls.autoRotate = false

    if (angleKey === 'front') {
      gsap.to(bottle.rotation, { x: 0, y: Math.PI, z: 0, duration: 0.8, ease: 'power2.out' })
      gsap.to(camera.position, { y: 0.98, z: 8.5, duration: 0.8 })
    } else if (angleKey === 'side') {
      gsap.to(bottle.rotation, { x: 0, y: Math.PI * 0.5, z: 0, duration: 0.8, ease: 'power2.out' })
      gsap.to(camera.position, { y: 0.98, z: 8.5, duration: 0.8 })
    } else if (angleKey === 'angle') {
      gsap.to(bottle.rotation, { x: 0.12, y: Math.PI * 0.75, z: 0, duration: 0.8, ease: 'power2.out' })
      gsap.to(camera.position, { y: 1.1, z: 8.5, duration: 0.8 })
    } else if (angleKey === 'cap') {
      gsap.to(bottle.rotation, { x: 0.52, y: Math.PI, z: 0, duration: 0.8, ease: 'power2.out' })
      gsap.to(camera.position, { y: 2.2, z: 7.2, duration: 0.8 })
    }
  }

  // Zoom controls
  const handleZoom = (delta) => {
    if (!rigRef.current?.camera) return
    const cam = rigRef.current.camera
    const newZ = Math.min(12, Math.max(5.5, cam.position.z + delta))
    gsap.to(cam.position, { z: newZ, duration: 0.35 })
  }

  // Reset Design
  const handleResetDesign = () => {
    setColorId('forest-green')
    setCustomHex('')
    setPaintFinish('matte')
    setCapId('bamboo')
    setSelectedArtwork('mountains')
    setSurfaceFinish('ribbed')
    setCustomName('Varun')
    setFontChoice('poppins')
    setSelectedPackaging(['giftbox'])
    handleAnglePreset('front')
    setSpin(true)
    notify('Bottle design reset to default!')
  }

  // AI Prompt Assistant (Recommendation Engine)
  const handleAiConcept = async (e) => {
    e.preventDefault()
    if (!aiPrompt.trim() || aiLoading) return
    setAiLoading(true)

    try {
      const q = aiPrompt.toLowerCase()
      if (q.includes('mountain') || q.includes('hike') || q.includes('outdoor')) {
        setColorId('forest-green')
        setCapId('bamboo')
        setSelectedArtwork('mountains')
        setPaintFinish('matte')
        setSurfaceFinish('ribbed')
        setFontChoice('poppins')
        setAiDesignStory('Alpine Explorer: Forest Green matte body with FSC bamboo cap and laser-engraved mountain peaks.')
      } else if (q.includes('ocean') || q.includes('sea') || q.includes('water') || q.includes('blue')) {
        setColorId('ocean-blue')
        setCapId('black')
        setSelectedArtwork('waves')
        setPaintFinish('glossy')
        setSurfaceFinish('smooth')
        setFontChoice('inter')
        setAiDesignStory('Oceanic Depths: Mineral blue glossy finish paired with coastal wave art.')
      } else if (q.includes('wood') || q.includes('oak') || q.includes('walnut') || q.includes('warm')) {
        setColorId('wood-oak')
        setCapId('wood')
        setSelectedArtwork('trees')
        setPaintFinish('matte')
        setSurfaceFinish('botanical')
        setFontChoice('fraunces')
        setAiDesignStory('Nordic Timber: Warm Nordic oak woodgrain finish with artisanal wood cap.')
      } else {
        setColorId('terracotta')
        setCapId('cork')
        setSelectedArtwork('sunset')
        setPaintFinish('matte')
        setSurfaceFinish('earth')
        setAiDesignStory('Desert Sunset: Natural baked terracotta tone with cork seal and sunset horizon line art.')
      }
      notify('AI generated custom bottle concept!')
    } catch {
      notify('AI generator ready')
    } finally {
      setAiLoading(false)
    }
  }

  // AI Artwork & Decal Generator
  const handleGenerateAiArt = async (e) => {
    if (e) e.preventDefault()
    if (!aiArtPrompt.trim() || aiArtLoading) return
    setAiArtLoading(true)
    try {
      const res = await api.generateArtwork({
        prompt: aiArtPrompt,
        theme: 'bottle stencil',
      })
      if (res && res.imageUrl) {
        setCustomArtworkImg(res.imageUrl)
        setSelectedArtwork('custom')
        notify(`AI generated stencil "${res.label}" mapped to 3D bottle!`)
      } else {
        notify('Could not generate artwork. Please try another prompt.')
      }
    } catch (err) {
      notify('AI artwork generator error: ' + (err.message || 'Server error'))
    } finally {
      setAiArtLoading(false)
    }
  }

  // Packaging Toggle
  const togglePackaging = (pkgId) => {
    setSelectedPackaging((prev) =>
      prev.includes(pkgId) ? prev.filter((id) => id !== pkgId) : [...prev, pkgId]
    )
  }

  // Add to Cart
  const handleAddToCart = () => {
    addToCart({
      productId: productType === 'paper' ? 'paper-bottle' : 'glass-classic',
      item: `Custom ${productType === 'paper' ? 'Paper' : 'Glass'} Bottle (${capacity})`,
      name: `Custom ${productType === 'paper' ? 'Paper' : 'Glass'} Bottle`,
      material: productType,
      size: capacity,
      color: activeColorHex,
      colorName: COLOR_PALETTE.find((c) => c.id === colorId)?.name || 'Custom',
      finish: paintFinish,
      cap: capId,
      capName: CAP_OPTIONS.find((c) => c.id === capId)?.name,
      artwork: selectedArtwork,
      surfaceFinish,
      engraving: customName,
      font: fontChoice,
      packaging: selectedPackaging,
      unitPrice: totalPrice,
      qty: 1,
    })
    notify('Custom bottle added to cart!')
  }

  // Save to MongoDB
  const handleSaveToMongo = async () => {
    setSavingDesign(true)
    try {
      await api.saveCustomDesign({
        title: customName ? `Design: ${customName}` : 'Custom GreenSip Bottle',
        material: productType,
        size: capacity,
        color: activeColorHex,
        capColor: capId,
        surfaceFinish,
        packaging: selectedPackaging.join(', '),
        engravedText: customName,
        estimatedPrice: totalPrice,
        aiPrompt,
      })
      notify('Saved custom bottle design to MongoDB cloud!')
    } catch {
      notify('Could not save design to database.')
    } finally {
      setSavingDesign(false)
    }
  }

  return (
    <div className="container bottle-studio-page">
      {/* Header */}
      <header className="page-header center" style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ fontSize: 'clamp(38px, 4.5vw, 56px)', fontFamily: 'Fraunces, serif', color: '#354F35' }}>
          Build Your Custom Bottle
        </h1>
        <p className="lead" style={{ margin: '8px auto 0', maxWidth: 640, color: '#354F35', opacity: 0.9 }}>
          Design a bottle that matches your style and supports a greener planet 🌱
        </p>
      </header>

      {/* Stepper Progress Bar */}
      <div className="studio-stepper-bar">
        <a href="#step-product" className="stepper-step active">
          <span className="step-circle">🍾</span>
          <span className="step-title">Product & Size</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-color" className="stepper-step">
          <span className="step-circle">🎨</span>
          <span className="step-title">Color & Paint</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-cap" className="stepper-step">
          <span className="step-circle">🧢</span>
          <span className="step-title">Cap & Closure</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-artwork" className="stepper-step">
          <span className="step-circle">🖌️</span>
          <span className="step-title">Artwork & Design</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-finish" className="stepper-step">
          <span className="step-circle">✨</span>
          <span className="step-title">Surface Finish</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-personalize" className="stepper-step">
          <span className="step-circle">✍️</span>
          <span className="step-title">Personalize</span>
        </a>
        <div className="stepper-line" />
        <a href="#step-packaging" className="stepper-step">
          <span className="step-circle">🎁</span>
          <span className="step-title">Packaging</span>
        </a>
      </div>

      <div className="studio-workspace-grid">
        {/* Left Column: Sticky 3D Viewport in Middle */}
        <div className="studio-viewport-col card">
          <div className="viewport-stage-wrap">
            {/* Top Badges */}
            <div className="studio-view-badge">
              <span>🔄 360° View</span>
            </div>
            <div className="studio-eco-badge" style={{ position: 'absolute', top: 16, right: 16, background: '#354F35', color: '#F8F0E3', padding: '6px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700, zIndex: 5, display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🍃 Eco Score 98/100</span>
            </div>

            {/* Vertical Angle Thumbnails on Left */}
            <div className="studio-angle-thumbs">
              <button
                type="button"
                className={`angle-thumb-btn ${activeAngle === 'front' ? 'active' : ''}`}
                onClick={() => handleAnglePreset('front')}
                title="Front View"
              >
                <img src="/studio_assets/thumb_front.png" alt="Front angle" />
              </button>
              <button
                type="button"
                className={`angle-thumb-btn ${activeAngle === 'side' ? 'active' : ''}`}
                onClick={() => handleAnglePreset('side')}
                title="Side View"
              >
                <img src="/studio_assets/thumb_side.png" alt="Side angle" />
              </button>
              <button
                type="button"
                className={`angle-thumb-btn ${activeAngle === 'angle' ? 'active' : ''}`}
                onClick={() => handleAnglePreset('angle')}
                title="45° View"
              >
                <img src="/studio_assets/thumb_angle.png" alt="45 degree angle" />
              </button>
              <button
                type="button"
                className={`angle-thumb-btn ${activeAngle === 'cap' ? 'active' : ''}`}
                onClick={() => handleAnglePreset('cap')}
                title="Cap View"
              >
                <img src="/studio_assets/thumb_cap.png" alt="Cap top view" />
              </button>
            </div>

            {/* 3D WebGL Canvas */}
            <div ref={mountRef} className="studio-3d-mount" role="img" aria-label="Interactive 3D Bottle Viewer" />

            {/* Floating Bottom Pill: Zoom and Reset */}
            <div style={{ position: 'absolute', bottom: 18, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 10, zIndex: 6 }}>
              <button
                type="button"
                className="chip"
                onClick={() => handleZoom(-1.5)}
                style={{ background: 'rgba(248, 240, 227, 0.95)', border: '1.5px solid var(--line)', fontWeight: 600, padding: '8px 16px', borderRadius: 999, cursor: 'pointer' }}
              >
                🔍 Zoom
              </button>
              <button
                type="button"
                className="chip"
                onClick={handleResetDesign}
                style={{ background: 'rgba(248, 240, 227, 0.95)', border: '1.5px solid var(--line)', fontWeight: 600, padding: '8px 16px', borderRadius: 999, cursor: 'pointer' }}
              >
                ↻ Reset
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => setSpin(!spin)}
                style={{ background: 'rgba(248, 240, 227, 0.95)', border: '1.5px solid var(--line)', fontWeight: 600, padding: '8px 16px', borderRadius: 999, cursor: 'pointer' }}
              >
                {spin ? '⏸ Pause' : '▶ Spin'}
              </button>
            </div>
          </div>

          {/* A Greener Choice Callout */}
          <div style={{ padding: '16px 20px', background: '#F8F0E3', borderRadius: 20, border: '1.5px solid var(--line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 18 }}>🍃</span>
              <strong style={{ color: '#354F35', fontSize: 15 }}>A Greener Choice 🌱</strong>
            </div>
            <p style={{ fontSize: 13, color: '#354F35', opacity: 0.85 }}>
              This design helps reduce plastic waste and supports a sustainable future.
            </p>
          </div>

          {/* 3 Eco Pills */}
          <div className="studio-trust-strip">
            <div className="trust-item">
              <span>🌿</span>
              <span>100% Eco-Friendly</span>
            </div>
            <div className="trust-item">
              <span>♻️</span>
              <span>Reduce Plastic</span>
            </div>
            <div className="trust-item">
              <span>🌍</span>
              <span>A Greener Tomorrow</span>
            </div>
          </div>

          {/* AI Design Assistant Card */}
          <div className="studio-ai-card">
            <div className="studio-ai-header">
              <strong>✨ AI Design Assistant</strong>
              <button
                type="button"
                className="chip small"
                onClick={() => setAiPrompt('Mountain bottle with wooden cap and my name')}
              >
                Try AI →
              </button>
            </div>
            <p className="studio-ai-sub">
              Describe your dream bottle and let AI suggest the perfect design!
            </p>
            <form className="studio-ai-form" onSubmit={handleAiConcept}>
              <input
                type="text"
                className="studio-ai-input"
                placeholder="e.g. Mountain bottle with wooden cap and my name"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
              />
              <button type="submit" className="studio-ai-submit" disabled={aiLoading}>
                {aiLoading ? 'AI Generating…' : 'Generate My Design →'}
              </button>
            </form>
            {aiDesignStory && (
              <div className="ai-story-callout" style={{ marginTop: 10 }}>
                <p><strong>Design Rationale:</strong> {aiDesignStory}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Customization Menus */}
        <div className="studio-controls-col">
          {/* Section 1: Product & Size */}
          <div id="step-product" className="card control-section">
            <div className="section-header-wrap">
              <h3>1. Product & Size</h3>
              <p>Choose your preferred bottle type and size</p>
            </div>

            <div className="base-product-grid">
              <div
                className={`base-product-card ${productType === 'paper' ? 'active' : ''}`}
                onClick={() => setProductType('paper')}
              >
                <span className="base-card-icon">🍃</span>
                <div className="base-card-info">
                  <strong>Kraft Paper Bottle</strong>
                  <span>(1-Day Circular)</span>
                </div>
              </div>

              <div
                className={`base-product-card ${productType === 'glass' ? 'active' : ''}`}
                onClick={() => setProductType('glass')}
              >
                <span className="base-card-icon">♻️</span>
                <div className="base-card-info">
                  <strong>Borosilicate Glass Bottle</strong>
                  <span>(1-Year Reusable)</span>
                </div>
              </div>
            </div>

            <div className="size-selector-row">
              <span className="size-label">Size:</span>
              <div className="size-pills-wrap">
                {['250 ml', '500 ml', '750 ml'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`size-pill-btn ${capacity === sz ? 'active' : ''}`}
                    onClick={() => setCapacity(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Color & Paint */}
          <div id="step-color" className="card control-section">
            <div className="section-header-wrap">
              <h3>2. Color & Paint</h3>
              <p>Pick a color and choose your paint finish</p>
            </div>

            <div className="studio-color-swatches-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
              {COLOR_PALETTE.map((c) => (
                <div
                  key={c.id}
                  className={`color-swatch-card ${colorId === c.id && !customHex ? 'active' : ''}`}
                  onClick={() => {
                    setColorId(c.id)
                    setCustomHex('')
                  }}
                >
                  <div className="swatch-circle-ring" style={{ background: c.hex }} />
                  <span className="color-card-name" style={{ fontSize: 12 }}>{c.name}</span>
                </div>
              ))}
            </div>

            {/* Custom Color Picker & Paint Finish Strip */}
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
              <div>
                <span className="size-label" style={{ display: 'block', marginBottom: 6 }}>Custom HEX Color:</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="color"
                    value={activeColorHex}
                    onChange={(e) => setCustomHex(e.target.value)}
                    style={{ width: 36, height: 36, borderRadius: 8, cursor: 'pointer', border: '1px solid var(--line)' }}
                  />
                  <input
                    type="text"
                    value={activeColorHex}
                    onChange={(e) => setCustomHex(e.target.value)}
                    style={{ width: 100, padding: '6px 10px', borderRadius: 10, border: '1px solid var(--line)', fontSize: 13, background: '#FFF' }}
                  />
                </div>
              </div>

              <div>
                <span className="size-label" style={{ display: 'block', marginBottom: 6 }}>Paint Finish:</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {PAINT_FINISHES.map((pf) => (
                    <button
                      key={pf.id}
                      type="button"
                      className={`size-pill-btn ${paintFinish === pf.id ? 'active' : ''}`}
                      onClick={() => setPaintFinish(pf.id)}
                      style={{ padding: '6px 14px', fontSize: 13 }}
                    >
                      {pf.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Cap & Closure */}
          <div id="step-cap" className="card control-section">
            <div className="section-header-wrap">
              <h3>3. Cap & Closure</h3>
              <p>Choose a stylish and functional cap</p>
            </div>

            <div className="studio-cap-grid">
              {CAP_OPTIONS.map((cp) => (
                <div
                  key={cp.id}
                  className={`cap-visual-card ${capId === cp.id ? 'active' : ''}`}
                  onClick={() => setCapId(cp.id)}
                >
                  <img src={cp.img} alt={cp.name} className="cap-thumb-img" />
                  <span className="cap-card-name">{cp.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Artwork & Design (The Star Feature) */}
          <div id="step-artwork" className="card control-section">
            <div className="section-header-wrap">
              <h3>4. Artwork & Design</h3>
              <p>Add artistic elements to make it unique</p>
            </div>

            {/* Category Tabs */}
            <div className="personalize-tabs" style={{ marginBottom: 16 }}>
              {ARTWORK_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`personalize-tab-btn ${artCategory === cat ? 'active' : ''}`}
                  onClick={() => setArtCategory(cat)}
                >
                  {cat === 'Mountains' ? '⛰ Mountains' : cat === 'Nature' ? '🌲 Nature' : cat === 'Floral' ? '🌸 Floral' : cat === 'Abstract' ? '🌊 Abstract' : cat === 'Minimal' ? '✨ Minimal' : cat === 'AI Art' ? '🎨 AI Decal' : '📁 Custom Upload'}
                </button>
              ))}
            </div>

            {artCategory === 'Custom Upload' ? (
              <div className="field">
                <label className="dropzone" htmlFor="st-artwork-upload">
                  {customArtworkImg ? (
                    <div className="uploaded-preview">
                      <img src={customArtworkImg} alt="Custom artwork" style={{ maxHeight: 70 }} />
                      <span className="small green">✓ Custom artwork mapped to 3D bottle</span>
                    </div>
                  ) : (
                    <>
                      <UploadIcon size={24} />
                      <span>Upload vector or PNG artwork (under 2 MB)</span>
                    </>
                  )}
                </label>
                <input
                  id="st-artwork-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/svg+xml"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    const r = new FileReader()
                    r.onload = () => {
                      setCustomArtworkImg(r.result)
                      notify('Custom artwork projected onto 3D bottle!')
                    }
                    r.readAsDataURL(file)
                  }}
                  className="sr"
                />
              </div>
            ) : artCategory === 'AI Art' ? (
              <div className="card studio-ai-art-panel" style={{ background: '#FAF6EF', padding: '18px', borderRadius: 14, border: '1.5px solid var(--line)', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 18 }}>🎨</span>
                    <strong style={{ fontSize: 14, color: '#354B32' }}>AI Stencil & Decal Studio</strong>
                  </div>
                  <span className="pill-tag small" style={{ fontSize: 11, background: '#354B32', color: '#F3EBDD', padding: '3px 8px' }}>
                    Dual-Engine AI
                  </span>
                </div>
                <p className="small muted" style={{ marginBottom: 12 }}>
                  Describe any emblem, nature motif, or botanical icon. Our AI creates an engraving decal rendered on your 3D bottle.
                </p>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input
                    type="text"
                    value={aiArtPrompt}
                    onChange={(e) => setAiArtPrompt(e.target.value)}
                    placeholder="e.g. Lotus blossom, Alpine mountain ridges, Pacific wave..."
                    style={{ flex: 1, padding: '10px 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#FFFFFF', color: '#1C2C1A', fontSize: 14 }}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleGenerateAiArt(e) }}
                  />
                  <button
                    type="button"
                    onClick={handleGenerateAiArt}
                    disabled={aiArtLoading || !aiArtPrompt.trim()}
                    className="btn btn-dark"
                    style={{ whiteSpace: 'nowrap', padding: '10px 18px', fontWeight: 600 }}
                  >
                    {aiArtLoading ? 'Generating…' : 'Generate Decal ✦'}
                  </button>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  <span className="small muted">Quick ideas:</span>
                  {[
                    'Lotus blossom stencil',
                    'Alpine peaks and pines',
                    'Ocean wave minimalist',
                    'Solar horizon geometric',
                    'Zen bamboo stalk'
                  ].map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => setAiArtPrompt(idea)}
                      className="chip"
                      style={{ fontSize: 11, padding: '4px 10px', background: '#F3EBDD', border: '1px solid var(--line)', cursor: 'pointer' }}
                    >
                      {idea}
                    </button>
                  ))}
                </div>
                {customArtworkImg && (
                  <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={customArtworkImg} alt="Active AI Decal" style={{ width: 36, height: 36, objectFit: 'contain', background: '#FFFFFF', padding: 3, borderRadius: 6, border: '1px solid var(--line)' }} />
                      <span className="small green" style={{ fontWeight: 600 }}>✓ AI decal active on 3D bottle</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomArtworkImg('')
                        setSelectedArtwork('none')
                      }}
                      className="btn btn-outline"
                      style={{ padding: '4px 10px', fontSize: 12 }}
                    >
                      Remove Decal
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Artwork Visual Gallery */
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
                {ARTWORK_PRESETS.map((art) => (
                  <div
                    key={art.id}
                    className={`cap-visual-card ${selectedArtwork === art.id && !customArtworkImg ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedArtwork(art.id)
                      setCustomArtworkImg('')
                    }}
                    style={{ padding: '8px 4px' }}
                    title={art.name}
                  >
                    <img src={art.img} alt={art.name} style={{ width: 44, height: 44, objectFit: 'contain' }} />
                    <span style={{ fontSize: 11, fontWeight: 600, marginTop: 4 }}>{art.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Artwork Fine-Tuning Controls */}
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--line)', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              <div>
                <span className="small muted" style={{ display: 'block', marginBottom: 4 }}>Artwork Scale:</span>
                <input
                  type="range"
                  min="0.6"
                  max="1.6"
                  step="0.1"
                  value={artworkScale}
                  onChange={(e) => setArtworkScale(parseFloat(e.target.value))}
                />
              </div>

              <div>
                <span className="small muted" style={{ display: 'block', marginBottom: 4 }}>Position Y:</span>
                <input
                  type="range"
                  min="-60"
                  max="60"
                  step="5"
                  value={artworkPosY}
                  onChange={(e) => setArtworkPosY(parseInt(e.target.value, 10))}
                />
              </div>

              <div>
                <span className="small muted" style={{ display: 'block', marginBottom: 4 }}>Opacity:</span>
                <input
                  type="range"
                  min="0.4"
                  max="1.0"
                  step="0.05"
                  value={artworkOpacity}
                  onChange={(e) => setArtworkOpacity(parseFloat(e.target.value))}
                />
              </div>

              {selectedArtwork && (
                <button
                  type="button"
                  className="chip small"
                  onClick={() => {
                    setSelectedArtwork('')
                    setCustomArtworkImg('')
                  }}
                  style={{ marginLeft: 'auto' }}
                >
                  Remove Art
                </button>
              )}
            </div>
          </div>

          {/* Section 5: Surface & Tactile Finish */}
          <div id="step-finish" className="card control-section">
            <div className="section-header-wrap">
              <h3>5. Surface & Tactile Finish</h3>
              <p>Enhance the feel and texture</p>
            </div>

            <div className="studio-finish-grid">
              {SURFACE_FINISHES.map((f) => (
                <div
                  key={f.id}
                  className={`finish-visual-card ${surfaceFinish === f.id ? 'active' : ''}`}
                  onClick={() => setSurfaceFinish(f.id)}
                >
                  <img src={f.img} alt={f.name} className="finish-circle-img" />
                  <span className="finish-card-name">{f.name}</span>
                  <span className="finish-card-extra">
                    {f.extra === 0 ? 'Included' : `+${formatINR(f.extra)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 6: Personalization Studio */}
          <div id="step-personalize" className="card control-section">
            <div className="section-header-wrap">
              <h3>6. Personalization Studio</h3>
              <p>Add your name, logo or message</p>
            </div>

            <div className="studio-personalize-card">
              <div className="personalize-main-row">
                {/* Input Fields */}
                <div className="personalize-inputs-wrap">
                  <div className="personalize-text-row">
                    <div style={{ position: 'relative', flex: 1 }}>
                      <span style={{ position: 'absolute', left: 12, top: 11, fontSize: 16 }}>👤</span>
                      <input
                        type="text"
                        className="personalize-text-input"
                        style={{ paddingLeft: 38 }}
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Enter your name"
                      />
                    </div>

                    <select
                      className="personalize-font-select"
                      value={fontChoice}
                      onChange={(e) => setFontStyle(e.target.value)}
                    >
                      {FONT_OPTIONS.map((fo) => (
                        <option key={fo.id} value={fo.id}>
                          {fo.name}
                        </option>
                      ))}
                    </select>

                    <select
                      className="personalize-font-select"
                      value={placement}
                      onChange={(e) => setPlacement(e.target.value)}
                    >
                      <option value="center">Center</option>
                      <option value="upper">Upper Bottle</option>
                      <option value="lower">Lower Bottle</option>
                    </select>
                  </div>

                  <div className="personalize-tools-row">
                    {/* B / I / Alignment */}
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className={`size-pill-btn ${isBold ? 'active' : ''}`}
                        onClick={() => setIsBold(!isBold)}
                        style={{ padding: '4px 12px', fontWeight: 800 }}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        className={`size-pill-btn ${isItalic ? 'active' : ''}`}
                        onClick={() => setIsItalic(!isItalic)}
                        style={{ padding: '4px 12px', fontStyle: 'italic' }}
                      >
                        I
                      </button>
                    </div>

                    {/* Color Swatch Dots */}
                    <div className="text-color-dots">
                      {['#FFFFFF', '#1A1A1A', '#C8A97E', '#354F35'].map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          className={`color-dot-btn ${nameColor === hex ? 'active' : ''}`}
                          style={{ background: hex }}
                          onClick={() => setNameColor(hex)}
                          title={hex}
                        />
                      ))}
                    </div>

                    {/* Optional Message Field */}
                    <input
                      type="text"
                      className="personalize-text-input"
                      style={{ maxWidth: 220, fontSize: 13, padding: '8px 12px' }}
                      placeholder="Optional quote (e.g. Stay Wild)"
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                    />
                  </div>
                </div>

                {/* Dark Green Signature Pill Preview */}
                <div style={{ width: 110, height: 60, borderRadius: 16, background: '#1A291A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}>
                  <span style={{ color: '#F8F0E3', fontFamily: fontChoice === 'pacifico' ? 'Pacifico, cursive' : 'Poppins, sans-serif', fontSize: 20, fontStyle: isItalic ? 'italic' : 'normal', fontWeight: isBold ? 700 : 400 }}>
                    {customName || 'Varun'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 7: Packaging & Accessories */}
          <div id="step-packaging" className="card control-section">
            <div className="section-header-wrap">
              <h3>7. Packaging & Accessories</h3>
              <p>Complete your order with eco-friendly extras</p>
            </div>

            <div className="studio-pkg-grid">
              {PACKAGING_OPTIONS.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`pkg-visual-card ${selectedPackaging.includes(pkg.id) ? 'active' : ''}`}
                  onClick={() => togglePackaging(pkg.id)}
                >
                  <img src={pkg.img} alt={pkg.name} className="pkg-thumb-img" />
                  <span className="pkg-card-name">{pkg.name}</span>
                  <span className="pkg-card-extra">+{formatINR(pkg.extra)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Final Design Summary & Sticky Bottom Checkout Bar */}
          <div className="studio-bottom-bar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 'auto' }}>
              <span style={{ fontSize: 28 }}>🍃</span>
              <div>
                <span style={{ fontSize: 12, color: 'var(--muted)', display: 'block' }}>Your Custom Bottle</span>
                <strong style={{ fontSize: 14, color: '#354F35' }}>
                  {productType === 'paper' ? 'Kraft Paper' : 'Borosilicate Glass'} · {capacity}
                </strong>
              </div>
            </div>

            <div className="studio-bottom-price">
              <div className="studio-price-digits">
                <span className="studio-final-price">{formatINR(totalPrice)}</span>
                <span className="studio-mrp-price">{formatINR(mrpPrice)}</span>
              </div>
            </div>

            <button
              type="button"
              className="wishlist-heart-btn"
              onClick={handleSaveToMongo}
              disabled={savingDesign}
              title="Save Design to Cloud"
            >
              ♡
            </button>

            <button
              type="button"
              className="studio-cta-btn"
              onClick={handleAddToCart}
            >
              <CartIcon size={20} /> Add to Cart →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
