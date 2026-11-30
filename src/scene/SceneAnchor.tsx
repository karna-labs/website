import type { SceneAnchorName } from './types'

/**
 * An empty box in the page that the 3D scene draws into: the emblem in the
 * hero, the layers beside the architecture, and so on. It holds no content
 * and is hidden from screen readers. Where there is no scene (no WebGL), the
 * box shows the background behind it like the space around the panels.
 */
export function SceneAnchor({ name, className = '' }: { name: SceneAnchorName; className?: string }) {
  return <div aria-hidden="true" data-scene={name} className={`pointer-events-none ${className}`} />
}
