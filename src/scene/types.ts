// What the page and the 3D scene say to each other. This file holds types
// only, so importing it adds nothing to the first script the page loads.

/**
 * How the scene behaves: "home" follows the home page as it is scrolled,
 * from sunset to night; "calm" is the low, slow dusk behind the other pages.
 */
export type SceneMode = 'home' | 'calm'

/**
 * The places in the page where the scene draws something of its own. Each
 * name is set on an empty, hidden element (see SceneAnchor), and the scene
 * draws into the box that element takes up.
 */
export type SceneAnchorName = 'emblem' | 'layers' | 'family' | 'beacons'

export interface SceneOptions {
  mode: SceneMode
  reducedMotion: boolean
  /** Called once the first frame is on the screen. */
  onReady: () => void
  /** Called when the scene cannot go on, for example when the graphics context is lost. */
  onFail: () => void
}

export interface SceneController {
  setMode: (mode: SceneMode) => void
  setReducedMotion: (reduced: boolean) => void
  dispose: () => void
}
