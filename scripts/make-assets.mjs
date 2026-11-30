// make-assets.mjs
//
// Brings the website's images up to date: the logo files from the KARNA
// brand kit, and the screenshot images from the emulator's screenshots.
//
// Run it from the website project:
//
//   node scripts/make-assets.mjs
//   node scripts/make-assets.mjs --screens /path/to/screenshots --brand /path/to/brand
//
// The brand kit is the folder brand/ of the organisation's .github
// repository (in a clone of the main repository, ../org/brand). Its
// README says how its files are drawn and rendered. Copied from it:
//
//   os/mark-current.svg       -> src/assets/brand/mark.svg       the mark in the header and footer
//   <product>/icon.svg        -> src/assets/brand/family/<product>.svg
//   os/icon.svg               -> public/favicon.svg
//   web/favicon-32.png        -> public/favicon-32.png
//   web/apple-touch-icon.png  -> public/apple-touch-icon.png
//   web/icon-192.png          -> public/icon-192.png
//   web/icon-512.png          -> public/icon-512.png             also the maskable icon
//   web/og-image.png          -> public/og-image.png             the link preview
//   <product>/icon-3d-512.png -> src/assets/brand/family3d/<product>.png   the 3D K of each product
//   website/icon-3d-512.png   -> brand/icon-3d.png               the README's logo
//
// From the screenshots, 540x960 each:
//
//   src/assets/screens/<name>.webp       270x480
//   src/assets/screens/<name>@2x.webp    540x960, the source's exact pixels
//
// The screenshots need the package sharp. It is looked up in the website
// project first and then in the directory the script is run from.

import { createRequire } from 'node:module'
import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// ---------------------------------------------------------------------------
// Constants

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** The screenshots: the images of the core repository, beside this one in a clone of the main repository. */
const SCREENS_DIR = '../core/docs/images'

/** The brand kit: the .github repository, in the folder org/ of a clone of the main repository. */
const BRAND_DIR = '../org/brand'

const SCREENS = ['home', 'home-night-kannada', 'assistant', 'drawer', 'languages', 'lock', 'clock', 'calculator']
const SCREEN_WIDTH = 540
const SCREEN_HEIGHT = 960
/** Quality of the half-size screenshots when lossy is smaller than lossless. */
const SCREEN_QUALITY = 90

/** The products whose tiles the site shows beside the repositories. */
const FAMILY = ['labs', 'os', 'core', 'apps', 'website', 'tools', 'ide']

const BRAND_FILES = [
  ['os/mark-current.svg', 'src/assets/brand/mark.svg'],
  ...FAMILY.map((product) => [`${product}/icon.svg`, `src/assets/brand/family/${product}.svg`]),
  ['os/icon.svg', 'public/favicon.svg'],
  ['web/favicon-32.png', 'public/favicon-32.png'],
  ['web/apple-touch-icon.png', 'public/apple-touch-icon.png'],
  ['web/icon-192.png', 'public/icon-192.png'],
  ['web/icon-512.png', 'public/icon-512.png'],
  ['web/og-image.png', 'public/og-image.png'],
  ['website/icon-3d-512.png', 'brand/icon-3d.png'],
  ...FAMILY.map((product) => [`${product}/icon-3d-512.png`, `src/assets/brand/family3d/${product}.png`]),
]

// ---------------------------------------------------------------------------
// Packages

const requirers = [createRequire(import.meta.url), createRequire(path.join(process.cwd(), 'package.json'))]

function loadSharp() {
  for (const requirer of requirers) {
    try {
      return requirer(requirer.resolve('sharp'))
    } catch {
      // Not here; try the next place.
    }
  }
  throw new Error('Cannot find "sharp". Install it in the website project, or run this script from a directory where it is installed.')
}

// ---------------------------------------------------------------------------
// Screenshots

async function screenshotFiles(sharp, name, screensDir) {
  const source = path.join(screensDir, `${name}.png`)
  const meta = await sharp(source).metadata()
  if (meta.width !== SCREEN_WIDTH || meta.height !== SCREEN_HEIGHT) {
    throw new Error(`${source} is ${meta.width}x${meta.height}, not ${SCREEN_WIDTH}x${SCREEN_HEIGHT}`)
  }

  // Full size: the source's own pixels, stored losslessly.
  const full = await sharp(source).webp({ lossless: true, quality: 100, effort: 6 }).toBuffer()

  // Half size: scaled once, then whichever of lossless and high-quality
  // lossy is smaller.
  const half = () => sharp(source).resize(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, { kernel: 'lanczos3', fit: 'fill' })
  const halfLossless = await half().webp({ lossless: true, quality: 100, effort: 6 }).toBuffer()
  const halfLossy = await half().webp({ quality: SCREEN_QUALITY, effort: 6, smartSubsample: true }).toBuffer()

  return [
    [`${name}.webp`, halfLossy.length < halfLossless.length ? halfLossy : halfLossless],
    [`${name}@2x.webp`, full],
  ]
}

// ---------------------------------------------------------------------------
// Main

function parseArguments(argv) {
  const options = { screensDir: path.resolve(ROOT, SCREENS_DIR), brandDir: path.resolve(ROOT, BRAND_DIR), screens: true, brand: true }
  for (let i = 0; i < argv.length; i++) {
    const argument = argv[i]
    if (argument === '--screens' && argv[i + 1]) {
      options.screensDir = path.resolve(process.cwd(), argv[++i])
    } else if (argument === '--brand' && argv[i + 1]) {
      options.brandDir = path.resolve(process.cwd(), argv[++i])
    } else if (argument === '--brand-only') {
      options.screens = false
    } else if (argument === '--screens-only') {
      options.brand = false
    } else {
      throw new Error(
        `Unknown argument "${argument}". Usage: node scripts/make-assets.mjs [--screens <dir>] [--brand <dir>] [--brand-only | --screens-only]`,
      )
    }
  }
  return options
}

async function main() {
  const options = parseArguments(process.argv.slice(2))
  const written = []

  if (options.brand) {
    for (const [from, to] of BRAND_FILES) {
      const target = path.join(ROOT, to)
      await mkdir(path.dirname(target), { recursive: true })
      await copyFile(path.join(options.brandDir, from), target)
      written.push(to)
    }
  }

  if (options.screens) {
    const sharp = loadSharp()
    for (const name of SCREENS) {
      for (const [file, data] of await screenshotFiles(sharp, name, options.screensDir)) {
        const relative = `src/assets/screens/${file}`
        await mkdir(path.dirname(path.join(ROOT, relative)), { recursive: true })
        await writeFile(path.join(ROOT, relative), data)
        written.push(relative)
      }
    }
  }

  for (const relative of written) {
    const { size } = await stat(path.join(ROOT, relative))
    console.log(`${relative.padEnd(48)} ${String(size).padStart(7)} bytes`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
