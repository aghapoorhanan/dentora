import { useEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { gsap } from 'gsap'
import {
  AmbientLight, Color, DirectionalLight, Group, LatheGeometry, Mesh, MeshStandardMaterial,
  PerspectiveCamera, Scene, SphereGeometry, ACESFilmicToneMapping, SRGBColorSpace,
  TubeGeometry, Vector2, Vector3, WebGLRenderer, Curve,
} from 'three'

class Thread extends Curve<Vector3> {
  constructor() { super() }

  override getPoint(t: number, target = new Vector3()) {
    const angle = t * Math.PI * 14
    const radius = 0.31 + Math.min(t * 2.8, 1) * 0.13
    return target.set(Math.cos(angle) * radius, -1.16 + 1.28 * t, Math.sin(angle) * radius)
  }
}

function createParts() {
  const titanium = new MeshStandardMaterial({ color: '#91b0c5', metalness: 0.68, roughness: 0.32 })
  const enamel = new MeshStandardMaterial({ color: '#fff2db', roughness: 0.25, metalness: 0.08 })
  const profile = (pairs: [number, number][]) => new LatheGeometry(pairs.map(([r, y]) => new Vector2(r, y)), 64)

  const screw = new Group()
  screw.add(new Mesh(profile([[0, -1.26], [.21, -1.26], [.3, -1.18], [.39, -.78], [.414, -.11], [.41, .15], [.39, .23], [0, .23]]), titanium))
  screw.add(new Mesh(new TubeGeometry(new Thread(), 182, .043, 8, false), titanium))

  const abutment = new Mesh(profile([[0, -.18], [.25, -.18], [.28, -.13], [.28, .01], [.37, .1], [.36, .2], [.28, .44], [.23, .5], [0, .5]]), titanium)
  const crownGeo = new SphereGeometry(1, 64, 40)
  const vertices = crownGeo.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    const y = vertices.getY(i)
    const z = vertices.getZ(i)
    const roundSquare = (component: number) => Math.sign(component) * Math.pow(Math.abs(component), .78)
    const top = Math.max(y, 0)
    const groove = Math.sin(x * 8) * Math.sin(z * 9) * .075 - .13 * Math.exp(-7 * (x * x + z * z))
    vertices.setXYZ(i, roundSquare(x) * (.76 + y * .11), y * .5 + top * groove, roundSquare(z) * (.63 + y * .08))
  }
  crownGeo.computeVertexNormals()
  const crown = new Mesh(crownGeo, enamel)

  return { screw, abutment, crown }
}

export default function ImplantModel({ fallback }: { fallback: ReactNode }) {
  const mount = useRef<HTMLDivElement>(null)
  const renderModel = useRef<(angle: number, open: boolean) => void>(() => {})
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const [angle, setAngle] = useState(-28)
  const [open, setOpen] = useState(true)
  const [unavailable, setUnavailable] = useState(false)

  useEffect(() => {
    const host = mount.current
    if (!host) return
    let renderer: WebGLRenderer
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setUnavailable(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = ACESFilmicToneMapping
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.append(renderer.domElement)

    const scene = new Scene()
    const camera = new PerspectiveCamera(35, 1, .1, 25)
    camera.position.set(0, 1.25, 7.3)
    camera.lookAt(0, .3, 0)

    scene.add(new AmbientLight(new Color('#c9e6ff'), 2.2))
    const key = new DirectionalLight('#fff0d6', 3.3)
    key.position.set(-2, 4, 4)
    const rim = new DirectionalLight('#48d8ff', 3.6)
    rim.position.set(3, 1, -3)
    scene.add(key, rim)

    const object = new Group()
    const { screw, crown, abutment } = createParts()
    object.add(screw, crown, abutment)
    object.rotation.set(.08, -.5, -.11)
    scene.add(object)

    const pose = { gap: 1 }
    const draw = () => {
      screw.position.y = -.42 * pose.gap
      abutment.position.y = .3 + .24 * pose.gap
      crown.position.y = 1.05 + .8 * pose.gap
      renderer.render(scene, camera)
    }
    const resize = new ResizeObserver(() => {
      if (!host.clientWidth || !host.clientHeight) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.position.z = Math.max(7.3, 5.3 / camera.aspect)
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight, false)
      draw()
    })
    resize.observe(host)

    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let lastOpen = true
    renderModel.current = (degrees, expanded) => {
      object.rotation.y = degrees * Math.PI / 180
      if (expanded !== lastOpen) {
        lastOpen = expanded
        gsap.killTweensOf(pose)
        if (motion.matches) pose.gap = Number(expanded)
        else gsap.to(pose, { gap: Number(expanded), duration: .65, ease: 'power2.inOut', onUpdate: draw })
      }
      draw()
    }

    const onContextLost = (event: Event) => {
      event.preventDefault()
      setUnavailable(true)
    }
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)
    return () => {
      resize.disconnect()
      gsap.killTweensOf(pose)
      const materials = new Set<MeshStandardMaterial>()
      object.traverse(part => {
        if (part instanceof Mesh) {
          part.geometry.dispose()
          materials.add(part.material)
        }
      })
      materials.forEach(material => material.dispose())
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)
      renderer.dispose()
      renderer.domElement.remove()
      renderModel.current = () => {}
    }
  }, [])

  useEffect(() => { renderModel.current(angle, open) }, [angle, open])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return
    drag.current = { x: event.clientX, angle }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  if (unavailable) return <div className="model-fallback">{fallback}<p role="status">مدل تعاملی در این مرورگر در دسترس نیست.</p></div>

  return <div className="model">
    <div className="model-stage" ref={mount} onPointerDown={startDrag} onPointerMove={event => {
      if (!drag.current || !event.isPrimary) return
      const next = Math.round(drag.current.angle + (event.clientX - drag.current.x) * .8)
      setAngle(((next + 180) % 360 + 360) % 360 - 180)
    }} onLostPointerCapture={() => { drag.current = null }} />
    <div className="model-controls">
      <label>چرخش مدل <input type="range" dir="ltr" min="-180" max="180" value={angle} onChange={event => setAngle(Number(event.target.value))} /></label>
      <button type="button" className="button button-outline" aria-pressed={!open} onClick={() => setOpen(!open)}>{open ? 'اتصال قطعات' : 'جداسازی قطعات'}</button>
    </div>
  </div>
}
