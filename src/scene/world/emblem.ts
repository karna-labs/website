// The object that floats above the sea in the hero: the project's logo, the
// K, in 3D. It is kept in this one module so that it can be replaced
// without touching the rest of the scene: the scene asks it for a group,
// sizes that group to fit the box the hero leaves for it, and calls
// `update` once a frame.
//
// The K is drawn as the mark in src/assets/brand/mark.svg is: a stem, and a
// sun whose two rays are the arms of the letter. The mark's 64-unit box is
// mapped to 1/16 of a unit here, centred on the sun.

import {
  AdditiveBlending,
  CapsuleGeometry,
  Color,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  PointLight,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  type Texture,
} from 'three'
import { PALETTE } from './palette'
import { createOrbMaterial } from './sky'

const BAR = 0.3125
const STEM = { x: -1.09, height: 2.75 }
const SUN = 0.625
const RAY = { length: 0.78, from: 1.42 }

/**
 * How far the object reaches from its centre, glow left out. The scene
 * scales the group so that a square a little more than twice this size
 * fills the box.
 */
export const EMBLEM_REACH = 1.55

export interface Emblem {
  group: Group
  /**
   * Moves the object for this frame. `time` and `dt` are in seconds;
   * `pointer` is -1 to 1 across the window, y upwards; `still` is true when
   * the reader asked for less motion, and the object should then hold a
   * fixed pose.
   */
  update: (time: number, dt: number, pointer: { x: number; y: number }, still: boolean) => void
}

export function createEmblem(glow: Texture, detail: 'high' | 'low'): Emblem {
  const group = new Group()
  // The outer group leans towards the pointer and bobs; the inner one turns.
  const lean = new Group()
  const turn = new Group()
  group.add(lean)
  lean.add(turn)
  const fine = detail === 'high'

  // Polished warm gold, which reflects the sunset the scene gives it as its environment.
  const gold = new MeshPhysicalMaterial({
    color: new Color('#e9c98f'),
    metalness: 0.95,
    roughness: 0.25,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
  })
  const capSegments = fine ? 10 : 6
  const radial = fine ? 32 : 18

  const stem = new Mesh(new CapsuleGeometry(BAR, STEM.height - BAR * 2, capSegments, radial), gold)
  stem.position.x = STEM.x
  turn.add(stem)

  // The two rays, up and to the right and down and to the right, each along its own direction.
  const rayGeometry = new CapsuleGeometry(BAR, RAY.length, capSegments, radial)
  for (const direction of [1, -1]) {
    const ray = new Mesh(rayGeometry, gold)
    const angle = direction * (Math.PI / 4)
    ray.position.set(Math.cos(angle) * RAY.from, Math.sin(angle) * RAY.from, 0)
    ray.rotation.z = angle - Math.PI / 2
    turn.add(ray)
  }

  // The sun, with its glow; it lights the stem and the rays.
  const sun = new Mesh(new SphereGeometry(SUN, fine ? 48 : 28, fine ? 32 : 18), createOrbMaterial(false, 0.9))
  turn.add(sun)
  const halo = new Sprite(
    new SpriteMaterial({
      map: glow,
      color: new Color(PALETTE.goldenOrange),
      blending: AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.7,
    }),
  )
  halo.scale.setScalar(SUN * 7)
  lean.add(halo)
  const light = new PointLight(new Color(PALETTE.goldenOrange), 4, 0, 2)
  light.position.z = 0.5
  turn.add(light)

  let leanX = 0
  let leanY = 0
  const update: Emblem['update'] = (time, dt, pointer, still) => {
    if (still) {
      lean.position.set(0, 0, 0)
      lean.rotation.set(0, 0, 0)
      turn.rotation.set(0.05, -0.32, 0)
      sun.scale.setScalar(1)
      return
    }
    // A slow turn to either side, never far enough to show the letter's back.
    turn.rotation.y = Math.sin(time * 0.22) * 0.55
    turn.rotation.x = Math.sin(time * 0.16) * 0.06
    const ease = 1 - Math.exp(-dt * 2.5)
    leanY += (pointer.x * 0.25 - leanY) * ease
    leanX += (-pointer.y * 0.15 - leanX) * ease
    lean.rotation.set(leanX, leanY, 0)
    lean.position.y = Math.sin(time * 0.8) * 0.06
    sun.scale.setScalar(1 + Math.sin(time * 1.1) * 0.012)
    halo.material.opacity = 0.66 + Math.sin(time * 1.1) * 0.05
  }

  return { group, update }
}
