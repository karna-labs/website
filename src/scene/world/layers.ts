// The architecture's six layers as floating glass plates, which move apart
// as the reader passes the section, with a light that travels down the line
// joining them.

import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  Shape,
  Sprite,
  SpriteMaterial,
  type Texture,
} from 'three'
import { PALETTE } from './palette'

const COUNT = 6
const WIDTH = 3.2
const DEPTH = 2.1

/** A rectangle with rounded corners, centred on the origin. */
export function roundedRect(width: number, height: number, radius: number): Shape {
  const shape = new Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

export interface Layers {
  group: Group
  /** `progress` is how far the reader has passed the section, 0 to 1. */
  animate: (time: number, progress: number, still: boolean) => void
}

export function createLayers(glow: Texture): Layers {
  const group = new Group()
  const stack = new Group()
  group.add(stack)

  const geometry = new ExtrudeGeometry(roundedRect(WIDTH, DEPTH, 0.24), {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
    curveSegments: 6,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.center()
  const edges = new EdgesGeometry(geometry, 40)

  const plates: Group[] = []
  for (let i = 0; i < COUNT; i += 1) {
    const plate = new Group()
    const top = i === 0
    const glass = new MeshStandardMaterial({
      color: new Color(top ? PALETTE.burntCaramel : PALETTE.darkCyan),
      emissive: new Color(top ? PALETTE.rustySpice : PALETTE.darkTeal),
      emissiveIntensity: 0.55,
      metalness: 0.2,
      roughness: 0.25,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
    })
    const outline = new LineBasicMaterial({
      color: new Color(top ? PALETTE.goldenOrange : PALETTE.pearlAqua),
      transparent: true,
      opacity: top ? 0.95 : 0.7,
    })
    plate.add(new Mesh(geometry, glass), new LineSegments(edges, outline))
    plate.renderOrder = COUNT - i
    stack.add(plate)
    plates.push(plate)
  }

  // The line through the middle of the plates, and the light on it.
  const lineGeometry = new BufferGeometry()
  lineGeometry.setAttribute('position', new Float32BufferAttribute([0, 1, 0, 0, -1, 0], 3))
  const line = new Line(
    lineGeometry,
    new LineBasicMaterial({ color: new Color(PALETTE.wheat), transparent: true, opacity: 0.45 }),
  )
  stack.add(line)
  const pulse = new Sprite(
    new SpriteMaterial({
      map: glow,
      color: new Color(PALETTE.goldenOrange),
      blending: AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      transparent: true,
    }),
  )
  pulse.scale.setScalar(0.9)
  stack.add(pulse)

  stack.rotation.x = 0.42

  const animate: Layers['animate'] = (time, progress, still) => {
    // Close together as the section arrives, apart as it reaches the middle of the screen.
    const t = still ? 1 : Math.min(1, Math.max(0, (progress - 0.12) / 0.4))
    const apart = t * t * (3 - 2 * t)
    const gap = 0.2 + apart * 0.52
    plates.forEach((plate, i) => {
      plate.position.y = ((COUNT - 1) / 2 - i) * gap
      plate.position.x = still ? 0 : Math.sin(time * 0.5 + i * 0.9) * 0.03
    })
    const half = ((COUNT - 1) / 2) * gap
    line.scale.y = half
    const travel = still ? 0.35 : (time * 0.18) % 1
    pulse.position.y = half - travel * 2 * half
    pulse.material.opacity = still ? 0.6 : Math.sin(travel * Math.PI) * 0.9
    stack.rotation.y = still ? -0.55 : -0.7 + (progress - 0.5) * 0.6 + Math.sin(time * 0.15) * 0.05
  }

  return { group, animate }
}
