import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowIcon, LeafLogo, RecycleIcon, ShieldIcon } from './Icons.jsx'
import {
  assembleRealisticBottle,
  buildRealisticProfile,
  paintRealisticKraftTexture,
  paintRealisticBump,
  createCinematicBackdrop,
  createFloatingParticles,
  createFloorShadow,
} from './realisticBottleModel.js'

gsap.registerPlugin(ScrollTrigger)

export { buildRealisticProfile, paintRealisticKraftTexture, paintRealisticBump }

export default function ScrollBottleHero() {
  const containerRef = useRef(null)
  const pinRef = useRef(null)
  const canvasMountRef = useRef(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [webGlSupported, setWebGlSupported] = useState(true)

  const scene1Ref = useRef(null)
  const scene2Ref = useRef(null)
  const scene3Ref = useRef(null)
  const scene4Ref = useRef(null)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      setReducedMotion(true)
      return
    }

    const mount = canvasMountRef.current
    if (!mount) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch (e) {
      console.warn('WebGL initialization failed, falling back:', e)
      setWebGlSupported(false)
      return
    }

    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h, true)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.08
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    mount.appendChild(renderer.domElement)

    // Three.js Scene Setup
    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture

    // Perspective Camera:
    // Balanced framing (z: 8.4 desktop / 9.6 mobile) proportional to the enlarged typography
    const isDesktop = window.innerWidth >= 960
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100)
    const initialZ = isDesktop ? 8.4 : 9.6
    const initialY = 0.72
    camera.position.set(0, initialY, initialZ)
    camera.lookAt(0, initialY, 0)

    // Studio Lighting
    const keyLight = new THREE.DirectionalLight(0xfff6ec, 2.3)
    keyLight.position.set(4, 7, 5)
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0xf2e8db, 1.2)
    fillLight.position.set(-5, 3, 3)
    scene.add(fillLight)

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.5)
    rimLight.position.set(0, 6, -5)
    scene.add(rimLight)

    const ambientLight = new THREE.HemisphereLight(0xffffff, 0xc7bca8, 0.65)
    scene.add(ambientLight)

    // BUILD HYPER-REALISTIC WOODEN / KRAFT BOTTLE (Scandinavian Warm Molded Pulp & Natural Wood Cap)
    const bottle = assembleRealisticBottle({
      color: '#D8C7B0',    // Scandinavian warm unbleached kraft / wood tone
      ink: '#354B32',      // Forest Green letterpress ink
      capColor: '#D6C3A2', // Natural wood / kraft cap matching Image 2
      capMaterial: 'bamboo',
    })
    const bottleGroup = bottle.group
    // Bottle scale refined to 0.76 (desktop) / 0.65 (mobile) to harmonize with large typography
    const bottleScale = isDesktop ? 0.76 : 0.65
    bottleGroup.scale.set(bottleScale, bottleScale, bottleScale)

    // Initial placement:
    // Placed at right column (x = 1.45) so left side has spacious large typography
    const initialX = isDesktop ? 1.45 : 0
    bottleGroup.position.set(initialX, -0.55, 0)
    bottleGroup.rotation.y = 0.06 // Front GreenSip leaf logo faces forward with subtle 3D angle
    scene.add(bottleGroup)

    // Backlit studio glow halo
    const halo = createCinematicBackdrop({ radius: 2.6, y: 0.72, z: -1.2 })
    halo.position.x = initialX
    halo.scale.set(1.3, 1.3, 1.3)
    scene.add(halo)

    // Floating ambient cellulose particles
    const particles = createFloatingParticles(32)
    scene.add(particles.points)

    // PEDESTAL LANDING SURFACE (Scene 4 only - strictly hidden in Scenes 1, 2, 3)
    const pedestalGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.18, 64)
    const pedestalMat = new THREE.MeshPhysicalMaterial({
      color: '#F3EBDD',
      roughness: 0.65,
      metalness: 0.02,
    })
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat)
    pedestal.position.set(0, -1.82, 0)
    pedestal.visible = false // Strictly hidden in Scenes 1, 2, 3
    scene.add(pedestal)

    // Soft Contact Floor Shadow (Forest Green tint)
    const shadowMesh = createFloorShadow(initialX, -1.82)
    shadowMesh.scale.set(bottleScale * 1.5, bottleScale * 1.5, bottleScale * 1.5)
    scene.add(shadowMesh)

    // Render animation loop
    let reqId
    let idleAngle = 0
    const animate = () => {
      reqId = requestAnimationFrame(animate)
      idleAngle += 0.002
      particles.update(idleAngle)
      renderer.render(scene, camera)
    }
    animate()

    // Handle Resize using full viewport dimensions
    const updateDimensions = () => {
      const nw = window.innerWidth
      const nh = window.innerHeight
      const curDesktop = nw >= 960
      camera.aspect = nw / nh
      const newZ = curDesktop ? 8.4 : 9.6
      const newY = 0.72
      camera.position.set(0, newY, newZ)
      camera.lookAt(0, newY, 0)
      camera.updateProjectionMatrix()
      renderer.setSize(nw, nh, true)
    }

    const handleResize = () => {
      updateDimensions()
    }
    window.addEventListener('resize', handleResize)

    // -----------------------------------------------------------------
    // GSAP ScrollTrigger Sequence (4 Cinematic Scenes)
    // -----------------------------------------------------------------
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          pin: pinRef.current,
          start: 'top top',
          end: '+=2800',
          scrub: 1.0,
          anticipatePin: 1,
        },
      })

      // SCENE 1 -> SCENE 2: Bottle moves to center-right, tilts gracefully, reveals anatomy
      tl.to(
        bottleGroup.position,
        {
          x: isDesktop ? 1.25 : 0,
          y: -0.35,
          z: 0.15,
          ease: 'power2.inOut',
          duration: 2,
        },
        0
      )
      tl.to(
        shadowMesh.position,
        {
          x: isDesktop ? 1.25 : 0,
          ease: 'power2.inOut',
          duration: 2,
        },
        0
      )
      tl.to(
        halo.position,
        {
          x: isDesktop ? 1.25 : 0,
          ease: 'power2.inOut',
          duration: 2,
        },
        0
      )
      tl.to(
        bottleGroup.rotation,
        {
          x: 0.1,
          y: Math.PI * 0.42,
          z: -0.14,
          ease: 'power2.inOut',
          duration: 2,
        },
        0
      )

      // Fade out Scene 1, Fade in Scene 2
      tl.to(scene1Ref.current, { opacity: 0, y: -40, duration: 1 }, 0)
      tl.fromTo(scene2Ref.current, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.5 }, 0.8)

      // SCENE 2 -> SCENE 3: Gutter Transition (Travels across divider to left)
      tl.to(scene2Ref.current, { opacity: 0, y: -40, duration: 1 }, 2)
      tl.fromTo(scene3Ref.current, { opacity: 0, scale: 0.95 }, { opacity: 1, scale: 1, duration: 1.2 }, 2.5)

      // Bottle moves behind central gutter
      tl.to(
        bottleGroup.position,
        {
          x: 0,
          z: -0.6,
          y: -0.3,
          ease: 'power1.inOut',
          duration: 1.6,
        },
        2
      )
      tl.to(
        shadowMesh.position,
        {
          x: 0,
          ease: 'power1.inOut',
          duration: 1.6,
        },
        2
      )
      tl.to(
        halo.position,
        {
          x: 0,
          ease: 'power1.inOut',
          duration: 1.6,
        },
        2
      )
      tl.to(
        bottleGroup.rotation,
        {
          x: -0.08,
          y: Math.PI * 1.15,
          z: 0.12,
          ease: 'power1.inOut',
          duration: 1.6,
        },
        2
      )

      tl.to(
        bottleGroup.position,
        {
          x: isDesktop ? -1.25 : 0,
          z: 0.1,
          y: -0.35,
          ease: 'power2.out',
          duration: 1.6,
        },
        3.6
      )
      tl.to(
        shadowMesh.position,
        {
          x: isDesktop ? -1.25 : 0,
          ease: 'power2.out',
          duration: 1.6,
        },
        3.6
      )
      tl.to(
        halo.position,
        {
          x: isDesktop ? -1.25 : 0,
          ease: 'power2.out',
          duration: 1.6,
        },
        3.6
      )
      tl.to(
        bottleGroup.rotation,
        {
          x: 0.06,
          y: Math.PI * 1.82,
          z: 0.08,
          ease: 'power2.out',
          duration: 1.6,
        },
        3.6
      )

      // SCENE 3 -> SCENE 4: Product Landing onto Elevated Center Pedestal
      tl.to(scene3Ref.current, { opacity: 0, y: -40, duration: 1 }, 5.0)
      tl.fromTo(scene4Ref.current, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1.5 }, 5.4)

      // Pedestal reveal only for Scene 4
      tl.to(
        pedestal,
        {
          visible: true,
          duration: 0.01,
        },
        5.0
      )
      tl.fromTo(
        pedestal.position,
        { y: -2.8 },
        { y: -1.82, ease: 'power3.out', duration: 2.0 },
        5.1
      )

      // Straightens upright and lands directly on center pedestal
      tl.to(
        bottleGroup.position,
        {
          x: 0,
          y: -0.55,
          z: 0,
          ease: 'power3.out',
          duration: 2.2,
        },
        5.2
      )
      tl.to(
        shadowMesh.position,
        {
          x: 0,
          y: -1.82,
          ease: 'power3.out',
          duration: 2.2,
        },
        5.2
      )
      tl.to(
        halo.position,
        {
          x: 0,
          ease: 'power3.out',
          duration: 2.2,
        },
        5.2
      )
      tl.to(
        bottleGroup.rotation,
        {
          x: 0,
          y: Math.PI * 2, // Aligns front seal and text directly toward user
          z: 0,
          ease: 'power3.out',
          duration: 2.2,
        },
        5.2
      )

      // Shadow intensifies on landing
      tl.fromTo(shadowMesh.material, { opacity: 0.25 }, { opacity: 0.85, duration: 1.8 }, 5.4)

      // SCENE 4 EXIT: Gracefully fade out Scene 4 and elevate bottle so it never collides with the next section
      tl.to(scene4Ref.current, { opacity: 0, y: -60, pointerEvents: 'none', ease: 'power2.in', duration: 0.8 }, 7.2)
      tl.set(scene4Ref.current, { display: 'none' }, 8.0)
      tl.to(bottleGroup.position, { y: 3.5, ease: 'power2.in', duration: 1.0 }, 7.2)
      tl.to(pedestal.position, { y: -3.5, ease: 'power2.in', duration: 1.0 }, 7.2)
      tl.to(shadowMesh.material, { opacity: 0, duration: 0.8 }, 7.2)
      tl.to(pinRef.current, { opacity: 0, duration: 0.6 }, 7.8)
      tl.set(pinRef.current, { pointerEvents: 'none' }, 8.4)
    }, containerRef)

    return () => {
      ctx.revert()
      cancelAnimationFrame(reqId)
      window.removeEventListener('resize', handleResize)
      renderer.dispose()
      pmrem.dispose()
      bottle.bodyGeo.dispose()
      bottle.bodyMat.dispose()
      bottle.bodyMap.dispose()
      bottle.bumpMap.dispose()
      pedestalGeo.dispose()
      pedestalMat.dispose()
      halo.geometry.dispose()
      halo.material.dispose()
      particles.points.geometry.dispose()
      particles.points.material.dispose()
      shadowMesh.geometry.dispose()
      shadowMesh.material.dispose()
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [reducedMotion])

  if (reducedMotion || !webGlSupported) {
    return (
      <section className="container hero-fallback">
        <div className="hero-text">
          <span className="pill-tag"><LeafLogo size={16} />Plastic-Free Hydration</span>
          <h1>Pure Nature.<br /><span className="green">Zero Plastic.</span></h1>
          <p className="lead">Experience the next generation of sustainable bottles. Unbleached kraft paper, plant-wax barrier, and leak-proof olive cap.</p>
          <div className="row">
            <Link to="/bottle-studio" className="btn btn-dark">AI Bottle Studio →</Link>
            <Link to="/shop" className="btn btn-outline">Explore Products</Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <div ref={containerRef} className="scroll-hero-container">
      <div ref={pinRef} className="scroll-hero-pin">
        {/* Three.js Canvas Layer */}
        <div ref={canvasMountRef} className="scroll-3d-canvas" aria-label="Cinematic 3D Kraft Bottle Animation" />

        {/* -------------------------------------------------------------
            SCENE 1: Hero Entrance (Balanced Two-Column Editorial)
           ------------------------------------------------------------- */}
        <div ref={scene1Ref} className="hero-overlay scene-1">
          <div className="hero-content-col">
            <div className="hero-badge">
              <span className="pill-tag"><LeafLogo size={16} color="#354B32" />100% Unbleached Kraft Cellulose</span>
              <span className="pill-tag"><RecycleIcon size={16} />Zero Microplastics</span>
            </div>
            <h1 className="hero-headline">
              Pure Nature.<br />
              <span className="hero-highlight">Zero Plastic.</span>
            </h1>
            <p className="hero-subtext">
              Meet the GreenSip kraft paper bottle. Engineered with a plant-wax inner shield and a precision olive-green cap.
            </p>
            <div className="hero-ctas">
              <Link to="/bottle-studio" className="btn btn-dark">
                Customize Your Bottle <ArrowIcon size={18} />
              </Link>
              <Link to="/shop" className="btn btn-outline">
                Shop Collection
              </Link>
            </div>
          </div>
          <div className="scroll-indicator">
            <span className="mouse-wheel" />
            <span className="scroll-prompt">Scroll to explore the journey</span>
          </div>
        </div>

        {/* -------------------------------------------------------------
            SCENE 2: Scroll Interaction & Anatomy
           ------------------------------------------------------------- */}
        <div ref={scene2Ref} className="hero-overlay scene-2">
          <div className="anatomy-cards-grid">
            <div className="card anatomy-card card-left">
              <span className="anatomy-num">01</span>
              <h3>Molded Kraft Body</h3>
              <p>Pressed from virgin FSC-certified tree cellulose. Ultra-light, naturally insulating, and sturdy for everyday commutes.</p>
            </div>
            <div className="card anatomy-card card-bottom">
              <span className="anatomy-num">02</span>
              <h3>Plant-Wax Barrier</h3>
              <p>100% food-grade carnauba and beeswax shield locks in water, fresh juices or cold brews without poly-film linings.</p>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------
            SCENE 3: Gutter Transition (Two clipped zones + Beige Divider)
           ------------------------------------------------------------- */}
        <div ref={scene3Ref} className="hero-overlay scene-3">
          <div className="gutter-transition-wrapper">
            <div className="clipped-panel panel-left">
              <span className="panel-tag">Source Phase</span>
              <h3>Forest to Bottle</h3>
              <p>Sustainably harvested Scandinavian fibers pressed with zero chemical bleach.</p>
            </div>

            {/* Central Beige Gutter Gap */}
            <div className="central-gutter-divider">
              <span className="divider-line" />
              <div className="gutter-badge">
                <LeafLogo size={20} color="#354B32" />
                <span>100% Circular</span>
              </div>
              <span className="divider-line" />
            </div>

            <div className="clipped-panel panel-right">
              <span className="panel-tag">Cycle Phase</span>
              <h3>100% Biodegradable</h3>
              <p>Naturally decomposes in home compost within 90 days. Zero toxic microplastics left behind.</p>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------
            SCENE 4: Product Landing
           ------------------------------------------------------------- */}
        <div ref={scene4Ref} className="hero-overlay scene-4">
          <div className="landing-content card">
            <span className="pill-tag"><ShieldIcon size={16} />Ready for Your Daily Routine</span>
            <h2>Everyday Hydration, Crafted for Earth</h2>
            <p>From office desks to weekend hikes, carry pure taste with zero compromise. Fully brandable with your personal initials or company logo.</p>
            <div className="landing-price-bar">
              <div className="price-item">
                <span className="muted small">Starting at</span>
                <span className="landing-price">₹18</span>
              </div>
              <div className="price-features">
                <span>✓ Leak-Proof Olive Cap</span>
                <span>✓ 500 ml Everyday Size</span>
                <span>✓ Food-Safe Certified</span>
              </div>
            </div>
            <div className="row center">
              <Link to="/bottle-studio" className="btn btn-dark">
                Design Your Custom Bottle <ArrowIcon size={18} />
              </Link>
              <Link to="/paper" className="btn btn-outline">
                View Paper Range
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
