// The 3D scene behind the whole site, "Ocean Sunset": a sky, a sun and the
// sea, and the few objects that stand in it beside some sections of the
// home page. It owns one WebGL renderer for the whole visit. This module and
// three.js are loaded only after the page's text is on the screen.

import {
  type BufferGeometry,
  Color,
  DirectionalLight,
  HemisphereLight,
  type Material,
  Mesh,
  MeshBasicMaterial,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Sprite,
  type Texture,
  Vector3,
  WebGLRenderer,
  Points,
  Line,
} from 'three'
import type { SceneController, SceneMode, SceneOptions } from '../types'
import { forgetAnchors, placeInBox, readAnchor, type AnchorBox } from './anchors'
import { createBeacons } from './beacons'
import { CARDS_EXTENT, createCards } from './cards'
import { EMBLEM_REACH, createEmblem } from './emblem'
import { createLayers } from './layers'
import { PALETTE } from './palette'
import { createSea, followCamera } from './sea'
import { createDome, createSkyUniforms, createStars, createSun } from './sky'
import { glowTexture, streakTexture } from './textures'

const FOV = 50
const OVERLAY_FOV = 30
const OVERLAY_DISTANCE = 12
const SKY_RADIUS = 2000
const SUN_DISTANCE = 1200
// How far the camera glides over the sea from the top of the home page to its end.
const GLIDE = 260

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// The colours of the sky at sunset and at night; the scene moves between them.
function colours(values: Record<string, string>) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, new Color(value)])) as Record<
    'zenith' | 'mid' | 'horizon' | 'horizonFar' | 'band' | 'glow',
    Color
  >
}
const mixHex = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`
const SUNSET = colours({
  zenith: PALETTE.inkBlack,
  mid: PALETTE.darkTeal,
  horizon: mixHex(PALETTE.burntCaramel, PALETTE.goldenOrange, 0.35),
  horizonFar: mixHex(PALETTE.darkTeal, PALETTE.darkCyan, 0.35),
  band: PALETTE.rustySpice,
  glow: PALETTE.goldenOrange,
})
const GOLD = new Color(PALETTE.goldenOrange)
const RUST = new Color(PALETTE.rustySpice)
const NIGHT = colours({
  zenith: mixHex(PALETTE.inkBlack, '#000000', 0.45),
  mid: mixHex(PALETTE.inkBlack, PALETTE.darkTeal, 0.28),
  horizon: mixHex(PALETTE.inkBlack, PALETTE.brownRed, 0.45),
  horizonFar: mixHex(PALETTE.inkBlack, PALETTE.darkTeal, 0.4),
  band: mixHex(PALETTE.inkBlack, PALETTE.oxidizedIron, 0.5),
  glow: PALETTE.brownRed,
})

// What polished surfaces reflect: the sunset sky of the hero, dark above
// and warm at the horizon, with the sun low in front and to one side,
// blurred into an environment map once.
function sunsetEnvironment(pmrem: PMREMGenerator): Texture {
  const uniforms = createSkyUniforms()
  uniforms.uSunDir.value.set(0.45, 0.12, -0.88).normalize()
  // Warmer than the sky itself, so that the gold keeps its colour: Ink
  // Black overhead, then Brown Red and Burnt Caramel down to a Golden
  // Orange horizon.
  uniforms.uMid.value.set(PALETTE.brownRed).lerp(new Color(PALETTE.inkBlack), 0.78)
  uniforms.uHorizon.value.set(PALETTE.goldenOrange).lerp(new Color(PALETTE.wheat), 0.45)
  uniforms.uHorizonFar.value.set(PALETTE.burntCaramel).lerp(new Color(PALETTE.inkBlack), 0.6)
  uniforms.uGlowStrength.value = 1.6
  const room = new Scene()
  const dome = createDome(uniforms, 50)
  const sun = new Mesh(new SphereGeometry(4, 24, 12), new MeshBasicMaterial({ color: new Color(PALETTE.goldenOrange).multiplyScalar(3) }))
  sun.position.copy(uniforms.uSunDir.value).multiplyScalar(40)
  room.add(dome, sun)
  const texture = pmrem.fromScene(room, 0.02).texture
  for (const mesh of [dome, sun]) {
    mesh.geometry.dispose()
    ;(mesh.material as Material).dispose()
  }
  return texture
}

export function createWorld(container: HTMLElement, options: SceneOptions): SceneController {
  const small = window.matchMedia('(max-width: 47.99rem)').matches
  const detail = small ? 'low' : 'high'
  let mode: SceneMode = options.mode
  let reduced = options.reducedMotion
  let disposed = false

  const renderer = new WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5))
  renderer.autoClear = false
  renderer.setClearColor(new Color(PALETTE.inkBlack))
  const canvas = renderer.domElement
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  container.appendChild(canvas)

  // The world: sky, sun, sea and the lights on the horizon.
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 0.3, SKY_RADIUS * 1.5)
  camera.rotation.order = 'YXZ'
  const sky = createSkyUniforms()
  const glow = glowTexture()
  const streak = streakTexture()
  const dome = createDome(sky, SKY_RADIUS)
  const stars = createStars(small ? 450 : 1100, SKY_RADIUS * 0.9)
  const sun = createSun(glow, SUN_DISTANCE * Math.tan((1.1 * Math.PI) / 180))
  const sea = createSea(sky, detail)
  const beacons = createBeacons(glow, streak)
  scene.add(dome, stars.points, sun.group, sea.mesh, beacons.group)

  // The objects beside the sections, drawn over the world in a second pass
  // from a camera of their own, so that each fills its box in the page.
  const overlay = new Scene()
  const overlayCamera = new PerspectiveCamera(OVERLAY_FOV, 1, 0.5, 60)
  const pmrem = new PMREMGenerator(renderer)
  const environment = sunsetEnvironment(pmrem)
  overlay.environment = environment
  overlay.environmentIntensity = 1.2
  const fill = new HemisphereLight(new Color(PALETTE.pearlAqua), new Color(PALETTE.inkBlack), 0.7)
  const sunLight = new DirectionalLight(new Color(PALETTE.goldenOrange), 2.2)
  sunLight.position.set(-0.4, 0.15, -1)
  const front = new DirectionalLight(new Color(PALETTE.wheat), 0.7)
  front.position.set(0.6, 0.9, 1)
  overlay.add(fill, sunLight, front)

  const emblem = createEmblem(glow, detail)
  const layers = createLayers(glow)
  const cards = createCards()
  overlay.add(emblem.group, layers.group, cards.group)

  // What the scene is easing towards, and where it is now.
  const now = { p: 0, amp: 1, timeScale: 1, sunX: 0.4, horizon: 0.66, camY: 3.2, sunDisc: 1 }
  let settled = false
  let time = 0
  const pointer = { x: 0, y: 0 }
  let width = 1
  let height = 1

  const resize = () => {
    width = Math.max(1, container.clientWidth)
    height = Math.max(1, container.clientHeight)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    overlayCamera.aspect = width / height
    overlayCamera.updateProjectionMatrix()
    stars.uniforms.uPixelRatio.value = renderer.getPixelRatio()
  }
  resize()

  const sunDir = new Vector3()

  // Where everything should be for the page as it is now.
  function targets(emblemBox: AnchorBox | null) {
    if (mode === 'calm') {
      return { p: 0.5, amp: 0.5, timeScale: 0.35, sunX: small ? 0.3 : 0.58, horizon: 0.72, camY: 2.1, sunDisc: 1 }
    }
    const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const p = reduced ? 0 : clamp(window.scrollY / scrollable)
    let sunX = small ? 0 : 0.45
    let horizon = small ? 0.72 : 0.66
    let sunDisc = 1
    if (emblemBox) {
      // The sun's path on the water lies under the hero's object, which
      // floats just above the horizon, measured as the page is at its top.
      sunX = ((emblemBox.left + emblemBox.width / 2) / width) * 2 - 1
      const top = emblemBox.top + window.scrollY
      const fitted = Math.min(emblemBox.width, emblemBox.height)
      horizon = clamp((top + emblemBox.height / 2 + fitted * 0.32) / height, small ? 0.3 : 0.55, 0.78)
      // While the hero's orb is on the screen it is the sun; the sky's sun shows as it leaves.
      const onScreen = clamp(Math.min(emblemBox.top + emblemBox.height, height - emblemBox.top) / emblemBox.height)
      sunDisc = 1 - onScreen
    }
    return { p, amp: 1, timeScale: 1, sunX, horizon, camY: lerp(3.2, 2.5, p), sunDisc }
  }

  function update(dt: number) {
    const emblemBox = mode === 'home' ? readAnchor('emblem', height) : null
    const goal = targets(emblemBox)
    if (!settled || reduced) {
      Object.assign(now, goal)
      settled = true
    } else {
      const quick = 1 - Math.exp(-dt * 3)
      const slow = 1 - Math.exp(-dt * 1.2)
      now.p += (goal.p - now.p) * quick
      now.sunDisc += (goal.sunDisc - now.sunDisc) * quick
      now.amp += (goal.amp - now.amp) * slow
      now.timeScale += (goal.timeScale - now.timeScale) * slow
      now.sunX += (goal.sunX - now.sunX) * slow
      now.horizon += (goal.horizon - now.horizon) * slow
      now.camY += (goal.camY - now.camY) * slow
    }
    if (!reduced) time += dt * now.timeScale
    const still = reduced

    // The hour: the sun sinks and the sky darkens as the page goes on.
    const p = now.p
    const elevation = lerp(0.055, -0.05, smooth(0.04, 0.85, p))
    const night = smooth(0.3, 0.88, p)
    const tanHalf = Math.tan((FOV * Math.PI) / 360)
    const azimuth = Math.atan(now.sunX * tanHalf * camera.aspect)
    sunDir.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), -Math.cos(azimuth) * Math.cos(elevation))
    sky.uSunDir.value.copy(sunDir)
    sky.uZenith.value.copy(SUNSET.zenith).lerp(NIGHT.zenith, night)
    sky.uMid.value.copy(SUNSET.mid).lerp(NIGHT.mid, night)
    sky.uHorizon.value.copy(SUNSET.horizon).lerp(NIGHT.horizon, night)
    sky.uHorizonFar.value.copy(SUNSET.horizonFar).lerp(NIGHT.horizonFar, night)
    sky.uBand.value.copy(SUNSET.band).lerp(NIGHT.band, night)
    sky.uGlow.value.copy(SUNSET.glow).lerp(NIGHT.glow, night)
    sky.uGlowStrength.value = lerp(1, 0.4, night) * lerp(0.7, 1, smooth(-0.08, 0.02, elevation))

    // The camera glides forward and a little lower; it looks up just enough
    // to put the horizon where the page wants it.
    camera.position.set(0, now.camY, -p * GLIDE)
    camera.rotation.set(Math.atan((now.horizon * 2 - 1) * tanHalf), 0, 0)
    camera.updateMatrixWorld()
    dome.position.copy(camera.position)
    stars.points.position.copy(camera.position)
    stars.uniforms.uNight.value = night
    stars.uniforms.uTime.value = time

    sun.group.position.copy(camera.position).addScaledVector(sunDir, SUN_DISTANCE)
    sun.opacity.value = now.sunDisc
    sun.disc.visible = now.sunDisc > 0.01
    sun.glow.material.opacity = lerp(0.6, 0.3, night) * smooth(-0.09, 0.0, elevation) * lerp(0.45, 1, now.sunDisc)
    sun.glow.material.color.copy(GOLD).lerp(RUST, night)

    followCamera(sea, camera.position)
    sea.uniforms.uTime.value = time
    sea.uniforms.uAmp.value = now.amp
    sea.uniforms.uSunVisible.value = smooth(-0.035, 0.012, elevation) * lerp(1, 0.4, night)

    beacons.update(camera, mode === 'home' ? readAnchor('beacons', height) : null, width, now.horizon * height, time, still)

    // The objects beside the sections.
    let overlayVisible = false
    const fit = (group: Object3D, box: AnchorBox | null, w: number, h: number) => {
      group.visible = mode === 'home' && box !== null && box.visible
      if (group.visible && box) {
        placeInBox(group, box, overlayCamera, width, height, OVERLAY_DISTANCE, w, h)
        overlayVisible = true
      }
      return group.visible ? box : null
    }
    if (fit(emblem.group, emblemBox, EMBLEM_REACH * 2.4, EMBLEM_REACH * 2.4)) emblem.update(time, dt, pointer, still)
    const layersBox = fit(layers.group, mode === 'home' ? readAnchor('layers', height) : null, 4.8, 4.6)
    if (layersBox) layers.animate(time, layersBox.progress, still)
    const cardsBox = fit(cards.group, mode === 'home' ? readAnchor('family', height) : null, CARDS_EXTENT.width, CARDS_EXTENT.height)
    if (cardsBox) cards.animate(time, cardsBox.progress, still)
    return overlayVisible
  }

  let readyCalled = false
  function render(dt: number) {
    const overlayVisible = update(dt)
    renderer.clear()
    renderer.render(scene, camera)
    if (overlayVisible) {
      renderer.clearDepth()
      renderer.render(overlay, overlayCamera)
    }
    if (!readyCalled) {
      readyCalled = true
      options.onReady()
    }
  }

  // The loop runs while the page is shown and the canvas is on the screen.
  // With reduced motion there is no loop: a frame is drawn only when the
  // page moves under it, so the objects stay beside their sections.
  let frame = 0
  let last = 0
  let onScreen = true
  const tick = (stamp: number) => {
    frame = window.requestAnimationFrame(tick)
    const elapsed = last === 0 ? 16 : stamp - last
    // Behind the calm pages the scene is drawn at half the rate.
    if (last !== 0 && mode === 'calm' && elapsed < 1000 / 31) return
    last = stamp
    render(Math.min(0.1, elapsed / 1000))
  }
  // Nothing is drawn until the shaders are ready (see `begin` below).
  let begun = false
  const start = () => {
    if (!begun || frame !== 0 || disposed || document.hidden || !onScreen) return
    last = 0
    if (reduced) {
      frame = window.requestAnimationFrame(() => {
        frame = 0
        render(0)
      })
      return
    }
    frame = window.requestAnimationFrame(tick)
  }
  const stop = () => {
    if (frame !== 0) window.cancelAnimationFrame(frame)
    frame = 0
  }
  const redrawIfStill = () => {
    if (reduced) start()
  }

  const onPointer = (event: PointerEvent) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1
    pointer.y = -((event.clientY / window.innerHeight) * 2 - 1)
  }
  const onResize = () => {
    resize()
    redrawIfStill()
  }
  const onVisibility = () => {
    if (document.hidden) stop()
    else start()
  }
  const visibility = new IntersectionObserver((entries) => {
    onScreen = entries.some((entry) => entry.isIntersecting)
    if (onScreen) start()
    else stop()
  })
  visibility.observe(container)
  const onLost = (event: Event) => {
    event.preventDefault()
    options.onFail()
  }
  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', redrawIfStill, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  canvas.addEventListener('webglcontextlost', onLost)

  // The shaders are compiled before the first frame, off the main thread
  // where the browser can, so the scene does not stall as it appears. The
  // product tiles' images are fetched once the scene is up.
  const begin = () => {
    if (begun || disposed) return
    begun = true
    start()
    const later = () => {
      cards.load(redrawIfStill)
    }
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(later, { timeout: 2000 })
    else setTimeout(later, 300)
  }
  update(0)
  Promise.all([renderer.compileAsync(scene, camera), renderer.compileAsync(overlay, overlayCamera)])
    .then(begin, begin)
  // Never wait on compiling for long.
  setTimeout(begin, 1200)

  function disposeObject(object: Object3D) {
    object.traverse((child) => {
      if (child instanceof Mesh || child instanceof Points || child instanceof Line || child instanceof Sprite) {
        const drawn = child as Object3D & { geometry: BufferGeometry; material: Material | Material[] }
        drawn.geometry.dispose()
        const materials = Array.isArray(drawn.material) ? drawn.material : [drawn.material]
        for (const material of materials) {
          const map = (material as Material & { map?: Texture | null }).map
          map?.dispose()
          material.dispose()
        }
      }
    })
  }

  return {
    setMode(next) {
      if (next === mode) return
      mode = next
      redrawIfStill()
    },
    setReducedMotion(next) {
      if (next === reduced) return
      reduced = next
      stop()
      start()
    },
    dispose() {
      if (disposed) return
      disposed = true
      stop()
      visibility.disconnect()
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', redrawIfStill)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onLost)
      disposeObject(scene)
      disposeObject(overlay)
      glow.dispose()
      streak.dispose()
      environment.dispose()
      pmrem.dispose()
      renderer.dispose()
      canvas.remove()
      forgetAnchors()
    },
  }
}
