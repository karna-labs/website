// Textures drawn in code, and the product tiles loaded from the site's own
// files. Nothing is fetched from anywhere else.

import { CanvasTexture, SRGBColorSpace, type Texture } from 'three'

function canvasOf(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No 2D canvas')
  return [canvas, context]
}

/** A soft white disc that fades to nothing at its edge, for glows. */
export function glowTexture(): Texture {
  const size = 128
  const [canvas, context] = canvasOf(size, size)
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.12, 'rgba(255,255,255,0.55)')
  gradient.addColorStop(0.35, 'rgba(255,255,255,0.16)')
  gradient.addColorStop(0.7, 'rgba(255,255,255,0.04)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** A thin vertical streak, brightest at its top, for a light's reflection on the water. */
export function streakTexture(): Texture {
  const [canvas, context] = canvasOf(32, 256)
  const vertical = context.createLinearGradient(0, 0, 0, 256)
  vertical.addColorStop(0, 'rgba(255,255,255,0.9)')
  vertical.addColorStop(0.25, 'rgba(255,255,255,0.35)')
  vertical.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = vertical
  context.fillRect(0, 0, 32, 256)
  // Narrow it towards the sides.
  context.globalCompositeOperation = 'destination-in'
  const horizontal = context.createLinearGradient(0, 0, 32, 0)
  horizontal.addColorStop(0, 'rgba(0,0,0,0)')
  horizontal.addColorStop(0.5, 'rgba(0,0,0,1)')
  horizontal.addColorStop(1, 'rgba(0,0,0,0)')
  context.fillStyle = horizontal
  context.fillRect(0, 0, 32, 256)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/**
 * Loads an image of the site (an SVG or a PNG) and draws it onto a square
 * canvas, so that a drawing is sharp at the size the texture is used.
 */
export function imageTexture(url: string, size: number): Promise<Texture> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.decoding = 'async'
    image.onload = () => {
      try {
        const [canvas, context] = canvasOf(size, size)
        context.drawImage(image, 0, 0, size, size)
        const texture = new CanvasTexture(canvas)
        texture.colorSpace = SRGBColorSpace
        texture.anisotropy = 4
        resolve(texture)
      } catch (error) {
        reject(error instanceof Error ? error : new Error('The image could not be drawn'))
      }
    }
    image.onerror = () => {
      reject(new Error(`The image ${url} could not be loaded`))
    }
    image.src = url
  })
}
