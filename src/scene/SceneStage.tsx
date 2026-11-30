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

// Runs `start` once the page has been drawn and the browser has a moment to
// spare, so that the text is on the screen before the scene is fetched.
function afterFirstPaint(start: () => void): () => void {
  let idle: number | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const schedule = () => {
    // Safari has no requestIdleCallback; a short wait does the same there.
    if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 1500 })
    else timer = setTimeout(start, 200)
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
  return () => {
    window.removeEventListener('load', schedule)
    if (idle !== undefined) window.cancelIdleCallback(idle)
    if (timer !== undefined) clearTimeout(timer)
  }
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

/**
 * The stage behind every page: a sky, a sun and the sea. A gradient in CSS
 * is shown at once, and stays where WebGL is missing or fails; the 3D scene
 * is loaded after the first paint and fades in over it. There is one scene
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

    const cancelStart = afterFirstPaint(() => {
      if (cancelled || !hasWebGL2()) return
      import('./world')
        .then(({ createWorld }) => {
          if (cancelled) return
          controller.current = createWorld(element, {
            mode: modeRef.current,
            reducedMotion: motion.matches,
            onReady: () => {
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
