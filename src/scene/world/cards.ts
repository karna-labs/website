// The seven products of the KARNA family as rounded cards that drift round
// in a ring beside "Built in public". Each card shows the product's rendered
// 3D icon, or its flat tile if the icon cannot be loaded.

import {
  Color,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  type Texture,
} from 'three'
import { BRAND_TILES, type BrandProduct } from '../../data/brand'
import { roundedRect } from './layers'
import { PALETTE } from './palette'
import { imageTexture } from './textures'
import apps from '../../assets/brand/family3d/apps.png'
import core from '../../assets/brand/family3d/core.png'
import ide from '../../assets/brand/family3d/ide.png'
import labs from '../../assets/brand/family3d/labs.png'
import os from '../../assets/brand/family3d/os.png'
import tools from '../../assets/brand/family3d/tools.png'
import website from '../../assets/brand/family3d/website.png'

const ORDER: BrandProduct[] = ['labs', 'os', 'core', 'apps', 'website', 'tools', 'ide']

// The rendered 3D icon of each product, from the brand kit.
const RENDERED: Record<BrandProduct, string> = { labs, os, core, apps, website, tools, ide }

const SIZE = 1.25
const RADIUS = 2.3
const TILT = 0.32

export interface Cards {
  group: Group
  /** Starts loading the tiles; the cards are plain until their tile arrives. */
  load: (onLoaded: () => void) => void
  animate: (time: number, progress: number, still: boolean) => void
}

export function createCards(): Cards {
  const group = new Group()
  const arc = new Group()
  group.add(arc)

  const body = new ExtrudeGeometry(roundedRect(SIZE * 0.985, SIZE * 0.985, SIZE * 0.22), {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 8,
  })
  body.translate(0, 0, -0.08)
  const bodyMaterial = new MeshStandardMaterial({
    color: new Color(PALETTE.inkBlack),
    emissive: new Color(PALETTE.darkTeal),
    emissiveIntensity: 0.25,
    metalness: 0.4,
    roughness: 0.45,
  })
  const face = new PlaneGeometry(SIZE, SIZE)

  const faces: MeshBasicMaterial[] = []
  const cards: Group[] = []
  ORDER.forEach(() => {
    const card = new Group()
    const material = new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    faces.push(material)
    card.add(new Mesh(body, bodyMaterial), new Mesh(face, material))
    arc.add(card)
    cards.push(card)
  })

  const load: Cards['load'] = (onLoaded) => {
    ORDER.forEach((product, i) => {
      const material = faces[i]
      if (!material) return
      const use = (texture: Texture) => {
        material.map = texture
        material.opacity = 1
        material.needsUpdate = true
        onLoaded()
      }
      // The flat tile stands in if the rendered icon cannot be loaded.
      const flat = () => imageTexture(BRAND_TILES[product], 384).then(use)
      imageTexture(RENDERED[product], 384).then(use, flat).catch(() => {
        // The card stays plain: its tile could not be loaded.
      })
    })
  }

  // The ring turns as the reader scrolls past, and slowly by itself.
  const animate: Cards['animate'] = (time, progress, still) => {
    const turn = still ? 0.2 : (progress - 0.5) * 2.2 + time * 0.06
    cards.forEach((card, i) => {
      const angle = (i / ORDER.length) * Math.PI * 2 + turn
      card.position.set(Math.sin(angle) * RADIUS, still ? 0 : Math.sin(time * 0.7 + i * 1.3) * 0.05, Math.cos(angle) * RADIUS)
      card.rotation.set(still ? 0 : Math.sin(time * 0.5 + i) * 0.04, angle, 0)
    })
    arc.rotation.x = TILT
  }

  return { group, load, animate }
}

/** The width and height of the arc of cards, for fitting it into its box. */
export const CARDS_EXTENT = { width: 2 * RADIUS + SIZE * 1.2, height: SIZE * 1.15 + 2 * RADIUS * Math.sin(TILT) + 0.2 }
