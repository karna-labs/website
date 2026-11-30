import { useEffect, useRef, useState } from 'react'
import type { SceneController, SceneMode } from './types'

// Whether this browser can draw the scene at all: three.js needs WebGL 2.
function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

// Runs `start` just after the page's first frame is on the screen: the text
// is drawn first, and the scene is built straight after it, without waiting
// for every image of the page to arrive.
function afterFirstPaint(start: () => void): () => void {
  let outer = 0
  let inner = 0
  outer = requestAnimationFrame(() => {
    inner = requestAnimationFrame(start)
  })
  return () => {
    cancelAnimationFrame(outer)
    cancelAnimationFrame(inner)
  }
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * The stage behind every page: a sky, a sun and the sea. A gradient in CSS
 * is shown at once, and stays where WebGL is missing or fails; the 3D scene
 * is fetched at once, built after the first paint, and fades in over it. There is one scene
 * for the whole visit: it stays when the page changes and only its mode
 * changes.
 */
export function SceneStage({ mode }: { mode: SceneMode }) {
  const container = useRef<HTMLDivElement>(null)
  const controller = useRef<SceneController | null>(null)
  const modeRef = useRef(mode)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    modeRef.current = mode
    controller.current?.setMode(mode)
  }, [mode])

  useEffect(() => {
    const element = container.current
    if (!element) return
    let cancelled = false
    const motion = window.matchMedia(REDUCED_MOTION)
    const onMotion = () => {
      controller.current?.setReducedMotion(motion.matches)
    }
    motion.addEventListener('change', onMotion)

    const fail = () => {
      setReady(false)
      controller.current?.dispose()
      controller.current = null
    }

    // The scene's code is fetched at once, alongside the rest of the page,
    // so that it is usually here by the time the first frame is drawn.
    const capable = hasWebGL2()
    const world = capable ? import('./world') : null
    world?.catch(() => {
      fail()
    })

    const cancelStart = afterFirstPaint(() => {
      if (cancelled || !world) return
      world
        .then(({ createWorld }) => {
          if (cancelled) return
          controller.current = createWorld(element, {
            mode: modeRef.current,
            reducedMotion: motion.matches,
            onReady: () => {
              // A mark in the browser's performance timeline, for measuring how
              // soon the scene appears.
              performance.mark('karna-scene-ready')
              if (!cancelled) setReady(true)
            },
            onFail: fail,
          })
        })
        .catch(() => {
          // The CSS background stays: the page is complete without the scene.
          fail()
        })
    })

    return () => {
      cancelled = true
      cancelStart()
      motion.removeEventListener('change', onMotion)
      controller.current?.dispose()
      controller.current = null
    }
  }, [])

  return (
    <div aria-hidden="true" className="stage">
      <div className={`stage-fallback ${mode === 'calm' ? 'stage-fallback-calm' : ''}`} />
      <div ref={container} className="stage-canvas" data-ready={ready} />
    </div>
  )
}
