import * as THREE from 'three'

/**
 * Builds an authentic, realistically proportioned 500ml paper bottle spline profile.
 * Total height: 3.55 units.
 * Base radius: 0.68, body radius: 0.74, neck radius: 0.25.
 */
export function buildRealisticProfile() {
  const R_BASE = 0.68
  const R_BODY = 0.74
  const R_NECK = 0.25
  const pts = []

  // Base with recessed concave push-up punt (like real molded pulp containers)
  pts.push(new THREE.Vector2(0, 0.06))
  pts.push(new THREE.Vector2(0.25, 0.06))
  pts.push(new THREE.Vector2(0.42, 0.02))
  pts.push(new THREE.Vector2(R_BASE - 0.08, 0.0))
  pts.push(new THREE.Vector2(R_BASE, 0.08))

  // Molded paper body: subtle ergonomic waist / taper
  pts.push(new THREE.Vector2(R_BODY - 0.01, 0.25))
  pts.push(new THREE.Vector2(R_BODY, 0.8))
  pts.push(new THREE.Vector2(R_BODY, 1.95))

  // Smooth ergonomic shoulder curve (smooth cubic easing transition)
  const steps = 30
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    // Ease-in-out curve
    const ease = t * t * (3 - 2 * t)
    const r = R_BODY - (R_BODY - R_NECK) * ease
    const y = 1.95 + t * 0.95
    pts.push(new THREE.Vector2(r, y))
  }

  // Neck collar ring & parting flange
  pts.push(new THREE.Vector2(R_NECK, 2.92))
  pts.push(new THREE.Vector2(R_NECK + 0.024, 2.96))
  pts.push(new THREE.Vector2(R_NECK + 0.024, 3.03))
  pts.push(new THREE.Vector2(R_NECK, 3.07))
  pts.push(new THREE.Vector2(R_NECK, 3.14))

  // Inner lip (visible before cap is screwed on)
  pts.push(new THREE.Vector2(R_NECK - 0.03, 3.14))
  pts.push(new THREE.Vector2(R_NECK - 0.03, 3.08))

  return pts
}

/**
 * Creates an ultra-realistic, precision sustainable cap with ergonomic bevel,
 * concentric top rings, 72 micro-knurling grip ribs, and brushed metal collar.
 */
export function createRealisticCap({ color = '#354B32', material = 'matte' } = {}) {
  const capGroup = new THREE.Group()

  // Precision cap profile:
  // Base rests over neck collar at y = 3.06, height extends to y = 3.52.
  // Outer radius 0.282. Top chamfer radius 0.25.
  const capPts = [
    new THREE.Vector2(0, 3.06),
    new THREE.Vector2(0.265, 3.06),
    new THREE.Vector2(0.282, 3.08),
    new THREE.Vector2(0.282, 3.48),
    new THREE.Vector2(0.272, 3.51),
    new THREE.Vector2(0.25, 3.53),
    // Concentric recessed ring on top face
    new THREE.Vector2(0.18, 3.53),
    new THREE.Vector2(0.175, 3.518),
    new THREE.Vector2(0.165, 3.518),
    new THREE.Vector2(0.16, 3.53),
    new THREE.Vector2(0, 3.53),
  ]
  const capGeo = new THREE.LatheGeometry(capPts, 180)

  // 72 fine tactile micro-knurling ribs along the grip band
  const pos = capGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const r = Math.hypot(x, z)
    if (r > 0.265 && y > 3.12 && y < 3.46) {
      // 72 subtle tactile vertical ridges
      const k = 1 + 0.01 * Math.cos(Math.atan2(z, x) * 72)
      pos.setX(i, x * k)
      pos.setZ(i, z * k)
    }
  }
  capGeo.computeVertexNormals()

  let capMat
  if (material === 'bamboo' || material === 'wood' || color === '#D6C3A2' || color === '#C8A97E') {
    // Natural bamboo / wood grain in warm Scandinavian kraft tone (as in Image 2)
    capMat = new THREE.MeshPhysicalMaterial({
      color: color && color !== '#354B32' ? color : '#D6C3A2',
      roughness: 0.68,
      metalness: 0.02,
      clearcoat: 0.0,
      envMapIntensity: 0.5,
    })
  } else {
    // Soft-touch satin matte Forest Green cap (#354B32)
    capMat = new THREE.MeshPhysicalMaterial({
      color: color || '#354B32',
      roughness: 0.64, // Soft-touch tactile matte
      metalness: 0.04, // Non-metallic composite
      clearcoat: 0.0,  // Completely eliminated harsh specular shine
      clearcoatRoughness: 0.8,
      envMapIntensity: 0.5,
    })
  }

  const capMesh = new THREE.Mesh(capGeo, capMat)
  capGroup.add(capMesh)

  // Trim gasket ring at base of cap (Precision dark forest-green seal ring #354F35)
  const trimPts = [
    new THREE.Vector2(0.248, 3.03),
    new THREE.Vector2(0.278, 3.03),
    new THREE.Vector2(0.278, 3.075),
    new THREE.Vector2(0.248, 3.075),
  ]
  const trimGeo = new THREE.LatheGeometry(trimPts, 90)
  const trimMat = new THREE.MeshPhysicalMaterial({
    color: '#354F35',
    roughness: 0.4,
    metalness: 0.2,
    clearcoat: 0.1,
  })
  const trimMesh = new THREE.Mesh(trimGeo, trimMat)
  capGroup.add(trimMesh)

  return { capGroup, capMesh, capMat, trimMesh }
}

/**
 * Procedurally paints an authentic unbleached Scandinavian kraft paper texture
 * with cellulose fibers, organic mottling, mold parting seams, and debossed letterpress graphics.
 * Strictly adheres to Warm Beige (#F3EBDD) and Forest Green (#354B32).
 */
export function paintRealisticKraftTexture(
  canvas,
  {
    color = '#D8C7B0',
    ink = '#354B32',
    capColor = '#354B32',
    customText = '',
    customInitials = '',
    logoImg = null,
  } = {}
) {
  const W = canvas.width
  const H = canvas.height
  const ctx = canvas.getContext('2d')

  // Base Warm Unbleached Kraft Paper tone (Authentic molded plant fiber tone)
  ctx.fillStyle = color
  ctx.fillRect(0, 0, W, H)

  // Multi-tone pulp mottling
  for (let i = 0; i < 350; i++) {
    const x = Math.random() * W
    const y = Math.random() * H
    const r = 40 + Math.random() * 240
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    const isDark = i % 2 === 0
    grad.addColorStop(0, isDark ? 'rgba(53, 75, 50, 0.035)' : 'rgba(243, 235, 221, 0.06)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = grad
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  // 50,000 microscopic cellulose pulp specks
  for (let i = 0; i < 50000; i++) {
    const isDark = i % 3 === 0
    ctx.fillStyle = isDark ? 'rgba(53, 75, 50, 0.04)' : 'rgba(243, 235, 221, 0.05)'
    const s = 0.5 + Math.random() * 1.8
    ctx.fillRect(Math.random() * W, Math.random() * H, s, s)
  }

  // 3,000 long organic wood fibers woven throughout
  ctx.lineWidth = 0.85
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * W
    const y = Math.random() * H
    const a = Math.random() * 6.28
    const l = 6 + Math.random() * 26
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(53, 75, 50, 0.035)' : 'rgba(243, 235, 221, 0.05)'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + Math.cos(a) * l * 0.5 + 2,
      y + Math.sin(a) * l * 0.5 - 2,
      x + Math.cos(a) * l,
      y + Math.sin(a) * l
    )
    ctx.stroke()
  }

  // Two vertical molded pulp split-mold parting seams (sides of bottle at W*0.25 and W*0.75)
  for (const sx of [W * 0.25, W * 0.75]) {
    ctx.fillStyle = 'rgba(243, 235, 221, 0.12)'
    ctx.fillRect(sx - 2, 0, 2, H)
    ctx.fillStyle = 'rgba(53, 75, 50, 0.06)'
    ctx.fillRect(sx, 0, 2, H)
  }

  // Subtle tactile horizontal lathe ridges across bottle body (as in Image 2)
  for (let y = H * 0.32; y < H * 0.95; y += 20) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)'
    ctx.fillRect(0, y, W, 4)
    ctx.fillStyle = 'rgba(53, 75, 50, 0.035)'
    ctx.fillRect(0, y + 4, W, 4)
  }

  // Subtle decorative forest-green neck gasket band (matches cap seal ring #354F35)
  const yNeck0 = H * 0.27
  const yNeck1 = H * 0.292
  ctx.fillStyle = '#354F35'
  ctx.globalAlpha = 0.9
  ctx.fillRect(0, yNeck0, W, yNeck1 - yNeck0)
  ctx.globalAlpha = 1.0

  // Center Brand Graphic Area (y ≈ H * 0.56)
  const yc = H * 0.56
  ctx.textAlign = 'center'

  if (logoImg) {
    const maxSz = 400
    const k = Math.min(maxSz / logoImg.width, maxSz / logoImg.height)
    ctx.drawImage(
      logoImg,
      W * 0.5 - (logoImg.width * k) / 2,
      yc - (logoImg.height * k) / 2,
      logoImg.width * k,
      logoImg.height * k
    )
  } else {
    // Debossed Letterpress Typography: "GreenSip"
    ctx.save()

    // 1px inner deboss shadow (pressed into the paper)
    ctx.fillStyle = 'rgba(53, 75, 50, 0.22)'
    ctx.font = '700 98px Fraunces, Georgia, serif'
    ctx.fillText('GreenSip', W * 0.5, yc + 56)

    // Primary Forest Green ink
    ctx.fillStyle = ink
    ctx.font = '700 98px Fraunces, Georgia, serif'
    ctx.fillText('GreenSip', W * 0.5, yc + 54)

    // Hand-crafted botanical leaf emblem above typography
    const s = 4.4
    ctx.save()
    ctx.translate(W * 0.5 - 24 * s, yc - 96 - 24 * s)
    ctx.scale(s, s)
    ctx.beginPath()
    ctx.moveTo(6, 42)
    ctx.bezierCurveTo(6, 20, 20, 6, 44, 4)
    ctx.bezierCurveTo(44, 28, 30, 42, 8, 42)
    ctx.closePath()
    ctx.fillStyle = ink
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(8, 40)
    ctx.bezierCurveTo(18, 28, 28, 18, 40, 8)
    ctx.strokeStyle = '#F3EBDD'
    ctx.lineWidth = 2.4 / s
    ctx.stroke()
    ctx.restore()

    // Certification & Material badges
    ctx.font = '600 32px Inter, sans-serif'
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.88
    ctx.fillText('100% UNBLEACHED KRAFT', W * 0.5, yc + 115)
    ctx.font = '500 24px Inter, sans-serif'
    ctx.fillText('ZERO PLASTIC • 500 ML', W * 0.5, yc + 155)

    // Back of bottle printing (at W * 0.0 and W * 1.0)
    ctx.font = 'italic 600 78px Fraunces, serif'
    ctx.fillText('Pure Nature', 0, yc - 20)
    ctx.fillText('Pure Nature', W, yc - 20)
    ctx.font = '700 36px Inter, sans-serif'
    ctx.fillText('100% CIRCULAR', 0, yc + 60)
    ctx.fillText('100% CIRCULAR', W, yc + 60)

    ctx.restore()
  }

  // Engraved initials badge (for studio personalization)
  if (customInitials && customInitials.trim()) {
    ctx.save()
    ctx.beginPath()
    ctx.arc(W * 0.5, yc - 150, 68, 0, Math.PI * 2)
    ctx.fillStyle = capColor
    ctx.fill()
    ctx.strokeStyle = '#F3EBDD'
    ctx.lineWidth = 4
    ctx.stroke()
    ctx.fillStyle = '#F3EBDD'
    ctx.font = '700 52px Inter, sans-serif'
    ctx.fillText(customInitials.trim().toUpperCase(), W * 0.5, yc - 132)
    ctx.restore()
  }

  // Custom text or quote
  if (customText && customText.trim()) {
    ctx.save()
    ctx.font = 'italic 500 46px Fraunces, Georgia, serif'
    ctx.fillStyle = ink
    ctx.fillText(`“${customText.trim()}”`, W * 0.5, yc + 215)
    ctx.restore()
  }

  // Cellulose fibers showing through ink (authenticity worn letterpress effect)
  for (let i = 0; i < 15000; i++) {
    ctx.fillStyle = color
    ctx.globalAlpha = 0.04 + Math.random() * 0.11
    const s = 0.8 + Math.random() * 1.6
    ctx.fillRect(Math.random() * W, Math.random() * H, s, s)
  }
  ctx.globalAlpha = 1.0
}

/**
 * Creates high-detail micro-bump map for realistic tactile pulp grain and embossed leaf motifs
 */
export function paintRealisticBump(canvas) {
  const S = canvas.width
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#808080'
  ctx.fillRect(0, 0, S, S)

  // Fine tactile paper grain noise
  for (let i = 0; i < 90000; i++) {
    const v = 118 + Math.random() * 32
    ctx.fillStyle = `rgb(${v},${v},${v})`
    ctx.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random() * 1.4, 1 + Math.random() * 1.4)
  }

  // Fine tactile horizontal ribbed rings (molded lathe rings as in Image 2)
  for (let y = 0; y < S; y += 18) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
    ctx.fillRect(0, y, S, 4)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.14)'
    ctx.fillRect(0, y + 4, S, 4)
  }

  // Botanical leaf embossed outlines
  const drawLeaf = (x, y, len, ang) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(ang)
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0)
    ctx.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0)
    ctx.closePath()
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)'
    ctx.lineWidth = 3
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.restore()
  }

  for (let i = 0; i < 220; i++) {
    drawLeaf(Math.random() * S, Math.random() * S, 60 + Math.random() * 60, Math.random() * 6.28)
  }
}

/**
 * Assembles a complete realistic bottle Three.js Group:
 * Paper body, satin olive or bamboo cap, brass trim ring, and wax seal.
 */
export function assembleRealisticBottle({
  color = '#D8C7B0',
  ink = '#354B32',
  capColor = '#D6C3A2',
  capMaterial = 'bamboo',
  customText = '',
  customInitials = '',
  logoImg = null,
} = {}) {
  const group = new THREE.Group()

  // 1. Body Geometry with Sculpted Origami Spiral Facets (as in AQUAFOLD reference)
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

  // 2. Body Textures
  const labelCanvas = document.createElement('canvas')
  labelCanvas.width = 2048
  labelCanvas.height = 1024
  paintRealisticKraftTexture(labelCanvas, {
    color,
    ink,
    capColor,
    customText,
    customInitials,
    logoImg,
  })
  const bodyMap = new THREE.CanvasTexture(labelCanvas)
  bodyMap.colorSpace = THREE.SRGBColorSpace
  bodyMap.anisotropy = 8

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = bumpCanvas.height = 1024
  paintRealisticBump(bumpCanvas)
  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.repeat.set(2, 1.75)
  bumpMap.anisotropy = 8

  // 3. Matte Kraft Paper Material (Zero cheap plastic gloss, authentic molded pulp touch)
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: bodyMap,
    bumpMap,
    bumpScale: 0.55,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(color),
    envMapIntensity: 0.45,
  })

  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat)
  bodyMesh.rotation.y = Math.PI // Face label forward
  group.add(bodyMesh)

  // 4. Precision Cap
  const { capGroup, capMesh, capMat, trimMesh } = createRealisticCap({
    color: capColor,
    material: capMaterial,
  })
  group.add(capGroup)

  return {
    group,
    bodyMesh,
    bodyGeo,
    bodyMat,
    bodyMap,
    bumpMap,
    capGroup,
    capMesh,
    capMat,
    trimMesh,
    labelCanvas,
    updateTexture: () => {
      bodyMap.needsUpdate = true
    },
  }
}

/**
 * Creates a soft cinematic backlit halo / studio glow disk placed behind the bottle.
 */
export function createCinematicBackdrop({ radius = 3.8, y = 1.765, z = -1.2 } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(256, 256, 0, 256, 256, 256)
  grad.addColorStop(0, 'rgba(243, 235, 221, 0.95)')
  grad.addColorStop(0.35, 'rgba(243, 235, 221, 0.65)')
  grad.addColorStop(0.7, 'rgba(243, 235, 221, 0.22)')
  grad.addColorStop(1, 'rgba(243, 235, 221, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 512, 512)

  const texture = new THREE.CanvasTexture(canvas)
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2)
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.set(0, y, z)
  return mesh
}

/**
 * Creates floating organic cellulose ambient motes drifting gently around the bottle.
 */
export function createFloatingParticles(count = 45) {
  const geo = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  const scales = new Float32Array(count)

  for (let i = 0; i < count; i++) {
    // Spread in a cylinder around bottle
    const theta = Math.random() * Math.PI * 2
    const radius = 0.8 + Math.random() * 2.5
    positions[i * 3 + 0] = Math.cos(theta) * radius
    positions[i * 3 + 1] = Math.random() * 4.0 - 0.2 // y from -0.2 to 3.8
    positions[i * 3 + 2] = Math.sin(theta) * radius

    scales[i] = 1.5 + Math.random() * 3.0
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geo.setAttribute('scale', new THREE.BufferAttribute(scales, 1))

  // Soft round particle texture
  const pCanvas = document.createElement('canvas')
  pCanvas.width = pCanvas.height = 64
  const pctx = pCanvas.getContext('2d')
  const pgrad = pctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  pgrad.addColorStop(0, 'rgba(243, 235, 221, 0.85)')
  pgrad.addColorStop(0.5, 'rgba(243, 235, 221, 0.4)')
  pgrad.addColorStop(1, 'rgba(243, 235, 221, 0)')
  pctx.fillStyle = pgrad
  pctx.fillRect(0, 0, 64, 64)

  const pMap = new THREE.CanvasTexture(pCanvas)
  const pMat = new THREE.PointsMaterial({
    size: 0.08,
    map: pMap,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  const points = new THREE.Points(geo, pMat)

  const update = (time) => {
    const pos = geo.attributes.position.array
    for (let i = 0; i < count; i++) {
      // Gentle vertical floating oscillation
      pos[i * 3 + 1] += Math.sin(time * 0.8 + i) * 0.002
      // Gentle slow orbit
      const ox = pos[i * 3 + 0]
      const oz = pos[i * 3 + 2]
      const ang = 0.0008
      pos[i * 3 + 0] = ox * Math.cos(ang) - oz * Math.sin(ang)
      pos[i * 3 + 2] = ox * Math.sin(ang) + oz * Math.cos(ang)
    }
    geo.attributes.position.needsUpdate = true
  }

  return { points, update }
}

/**
 * Realistic soft multi-stop contact floor shadow disk in Forest Green tint
 */
export function createFloorShadow(initialX = 0, initialZ = 0) {
  const geo = new THREE.CircleGeometry(1.65, 64)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  grad.addColorStop(0, 'rgba(53, 75, 50, 0.38)')
  grad.addColorStop(0.38, 'rgba(53, 75, 50, 0.16)')
  grad.addColorStop(0.75, 'rgba(53, 75, 50, 0.03)')
  grad.addColorStop(1, 'rgba(53, 75, 50, 0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)

  const map = new THREE.CanvasTexture(canvas)
  const mat = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set(initialX, 0.002, initialZ)
  return mesh
}

