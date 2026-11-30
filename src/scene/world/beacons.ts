// The road for developers as three lights on the horizon, Now, Next and
// Later, which come on one after another beside that section, each with
// its reflection on the water.

import { AdditiveBlending, Color, Group, Sprite, SpriteMaterial, Vector3, type PerspectiveCamera, type Texture } from 'three'
import type { AnchorBox } from './anchors'
import { PALETTE } from './palette'

const COLOURS = [PALETTE.pearlAqua, PALETTE.goldenOrange, PALETTE.wheat]
const DISTANCE = 520

export interface Beacons {
  group: Group
  /** Places the lights along the horizon under the box, and lights them by how far the reader has come. */
  update: (camera: PerspectiveCamera, box: AnchorBox | null, viewWidth: number, horizonY: number, time: number, still: boolean) => void
}

export function createBeacons(glow: Texture, streak: Texture): Beacons {
  const group = new Group()
  const lights = COLOURS.map((colour) => {
    const light = new Sprite(
      new SpriteMaterial({
        map: glow,
        color: new Color(colour),
        blending: AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        opacity: 0,
      }),
    )
    const reflection = new Sprite(
      new SpriteMaterial({
        map: streak,
        color: new Color(colour),
        blending: AdditiveBlending,
        depthTest: false,
        depthWrite: false,
        transparent: true,
        opacity: 0,
      }),
    )
    reflection.center.set(0.5, 1)
    light.renderOrder = 4
    reflection.renderOrder = 4
    group.add(light, reflection)
    return { light, reflection }
  })

  const direction = new Vector3()
  const update: Beacons['update'] = (camera, box, viewWidth, horizonY, time, still) => {
    group.visible = box !== null && box.visible
    if (!box || !group.visible) return
    const size = DISTANCE * 0.04
    lights.forEach(({ light, reflection }, i) => {
      // Spread across the box, a quarter of the way in from each side.
      const x = box.left + box.width * (0.2 + i * 0.3)
      direction.set((x / viewWidth) * 2 - 1, 0, 0.5).unproject(camera).sub(camera.position)
      direction.y = 0
      direction.normalize()
      light.position.copy(camera.position).addScaledVector(direction, DISTANCE)
      // Just above the water's edge.
      light.position.y = DISTANCE * 0.006
      reflection.position.copy(light.position)
      reflection.position.y = 0
      // The lights show while the open box beside the heading passes over
      // the horizon, and come on one after another as it does.
      const passed = (horizonY - box.top) / box.height
      const start = 0.12 + i * 0.16
      const on = still ? 1 : Math.min(1, Math.max(0, (passed - start) / 0.14))
      const fade = still ? 1 : Math.min(1, Math.max(0, (1.05 - passed) / 0.15))
      const pulse = still ? 1 : 0.85 + 0.15 * Math.sin(time * 1.6 + i * 2.1)
      const level = on * fade * pulse
      light.material.opacity = level
      light.scale.setScalar(size * (0.8 + 0.4 * level))
      reflection.material.opacity = level * 0.55
      reflection.scale.set(size * 0.35, size * 1.8, 1)
    })
  }

  return { group, update }
}
