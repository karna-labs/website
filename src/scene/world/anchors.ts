// Finds the boxes in the page that the scene draws into, and places a 3D
// object so that it fills its box on the screen.

import type { Object3D, PerspectiveCamera } from 'three'
import type { SceneAnchorName } from '../types'

export interface AnchorBox {
  /** The box, in CSS pixels from the top left of the window. */
  left: number
  top: number
  width: number
  height: number
  /** True when any part of the box is on the screen, with a margin. */
  visible: boolean
  /** 0 when the box's top reaches the bottom of the window, 1 when its bottom leaves the top. */
  progress: number
}

const found = new Map<SceneAnchorName, Element>()

/** The box of the anchor with this name, or null when the page has none. */
export function readAnchor(name: SceneAnchorName, viewHeight: number): AnchorBox | null {
  let element = found.get(name)
  if (!element?.isConnected) {
    element = document.querySelector(`[data-scene="${name}"]`) ?? undefined
    if (element) found.set(name, element)
    else found.delete(name)
  }
  if (!element) return null
  const rect = element.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return null
  const margin = viewHeight * 0.25
  const visible = rect.bottom > -margin && rect.top < viewHeight + margin
  const progress = Math.min(1, Math.max(0, (viewHeight - rect.top) / (viewHeight + rect.height)))
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, visible, progress }
}

export function forgetAnchors(): void {
  found.clear()
}

/**
 * Puts `object` in front of `camera` (which sits at the origin and looks
 * along -z) so that a shape `fitWidth` by `fitHeight` units fills the box.
 * Returns the scale it was given.
 */
export function placeInBox(
  object: Object3D,
  box: AnchorBox,
  camera: PerspectiveCamera,
  viewWidth: number,
  viewHeight: number,
  distance: number,
  fitWidth: number,
  fitHeight: number,
): number {
  const unitsPerPixel = (2 * distance * Math.tan((camera.fov * Math.PI) / 360)) / viewHeight
  const centreX = box.left + box.width / 2
  const centreY = box.top + box.height / 2
  object.position.set((centreX - viewWidth / 2) * unitsPerPixel, (viewHeight / 2 - centreY) * unitsPerPixel, -distance)
  const scale = Math.min((box.width * unitsPerPixel) / fitWidth, (box.height * unitsPerPixel) / fitHeight)
  object.scale.setScalar(scale)
  return scale
}
