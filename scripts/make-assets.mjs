// make-assets.mjs
//
// Regenerates the raster brand assets and the screenshot images of the
// KARNA OS website from their sources.
//
// Run it from the website project:
//
//   node scripts/make-assets.mjs
//   node scripts/make-assets.mjs --screens /path/to/screenshots
//   node scripts/make-assets.mjs --wordmark
//
// Sources (read, never written):
//   src/assets/brand/mark.svg        the mark, drawn by hand
//   src/assets/brand/wordmark.svg    the mark and "KARNA OS" as outlines
//   public/favicon.svg               the mark tuned for 16 and 32 px
//   <screens>/<name>.png             the emulator screenshots, 540x960 each
//
// Outputs:
//   public/favicon-32.png            32x32, from favicon.svg
//   public/apple-touch-icon.png      180x180, opaque
//   public/icon-192.png              192x192
//   public/icon-512.png              512x512, also usable as a maskable icon
//   public/og-image.png              1200x630, the link preview
//   src/assets/screens/<name>.webp       270x480
//   src/assets/screens/<name>@2x.webp    540x960, the source's exact pixels
//
// --screens <dir> names the folder holding the original screenshots. Without
// it, SCREENS_DIR below is used (relative to the website project).
//
// --wordmark also rewrites src/assets/brand/wordmark.svg from mark.svg and
// the IBM Plex Sans SemiBold outlines. It is only needed after mark.svg or
// the lettering constants below change.
//
// Needs the packages sharp, opentype.js, @fontsource/ibm-plex-sans and
// @fontsource/ibm-plex-mono. They are looked up in the website project first
// and then in the directory the script is run from.

import { createRequire } from 'node:module'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// ---------------------------------------------------------------------------
// Constants

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/**
 * Where the original screenshots are, relative to the website project: the
 * images of the core repository, which is the folder beside this one in a
 * clone of the main repository.
 */
const SCREENS_DIR = '../core/docs/images'

const SCREENS = [
  'home',
  'home-night-kannada',
  'assistant',
  'drawer',
  'languages',
  'lock',
  'clock',
  'calculator',
]
const SCREEN_WIDTH = 540
const SCREEN_HEIGHT = 960
/** Quality of the half-size screenshots when lossy is smaller than lossless. */
const SCREEN_QUALITY = 90

const COLOR = {
  page: '#0B0B0D',
  surface: '#121215',
  text: '#EDE9E0',
  accent: '#F2A73B',
}

const PATHS = {
  mark: 'src/assets/brand/mark.svg',
  wordmark: 'src/assets/brand/wordmark.svg',
  favicon: 'public/favicon.svg',
  screens: 'src/assets/screens',
  public: 'public',
}

/** The side of the mark's 64-unit box as a share of an app icon's side. */
const ICON_MARK_SHARE = 0.66

/** The lettering of the wordmark, in the units of the mark's 64-unit box. */
const WORDMARK = { text: 'KARNA OS', size: 32, tracking: 0.04, gap: 12 }

const FONT_FILES = {
  sans500: '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff',
  sans600: '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff',
  mono400: '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff',
}

// ---------------------------------------------------------------------------
// Packages

const requirers = [
  createRequire(import.meta.url),
  createRequire(path.join(process.cwd(), 'package.json')),
]

function resolvePackageFile(id) {
  for (const requirer of requirers) {
    try {
      return requirer.resolve(id)
    } catch {
      // Not here; try the next place.
    }
  }
  const name = id.startsWith('@') ? id.split('/').slice(0, 2).join('/') : id.split('/')[0]
  throw new Error(
    `Cannot find "${id}". Install ${name} in the website project, or run this script from a directory where it is installed.`,
  )
}

const sharp = requirers[0](resolvePackageFile('sharp'))
const opentype = requirers[0](resolvePackageFile('opentype.js'))

async function loadFont(key) {
  const bytes = await readFile(resolvePackageFile(FONT_FILES[key]))
  return opentype.parse(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
}

// ---------------------------------------------------------------------------
// SVG helpers

const fromRoot = (...parts) => path.join(ROOT, ...parts)

/** Rounds to two decimals and drops trailing zeros. */
const num = (value) => String(Math.round(value * 100) / 100)

/** What is inside the root element of an SVG file, without comments or a title. */
function innerSvg(source) {
  const open = source.indexOf('<svg')
  const start = source.indexOf('>', open) + 1
  const end = source.lastIndexOf('</svg>')
  if (open < 0 || end < 0) throw new Error('Not an SVG document')
  return source
    .slice(start, end)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    .replace(/\n\s*\n/g, '\n')
    .trim()
}

function viewBoxOf(source) {
  const match = /viewBox="([^"]+)"/.exec(source)
  if (!match) throw new Error('The SVG has no viewBox')
  const [x, y, width, height] = match[1].trim().split(/[\s,]+/).map(Number)
  return { x, y, width, height }
}

/** The content of an SVG file with its `currentColor` set to one colour. */
const inColor = (inner, color) => inner.replaceAll('currentColor', color)

/** One glyph's outline as path data, written out with two decimals. */
function pathData(commands) {
  return commands
    .map((command) => {
      switch (command.type) {
        case 'M':
        case 'L':
          return `${command.type}${num(command.x)} ${num(command.y)}`
        case 'Q':
          return `Q${num(command.x1)} ${num(command.y1)} ${num(command.x)} ${num(command.y)}`
        case 'C':
          return `C${num(command.x1)} ${num(command.y1)} ${num(command.x2)} ${num(command.y2)} ${num(command.x)} ${num(command.y)}`
        case 'Z':
          return 'Z'
        default:
          throw new Error(`Unexpected path command "${command.type}"`)
      }
    })
    .join('')
}

/** The outlines of one line of text as path data, and its advance width. */
function outline(font, text, { x, y, size, tracking = 0 }) {
  const scale = size / font.unitsPerEm
  const glyphs = font.stringToGlyphs(text)
  let d = ''
  let pen = x
  glyphs.forEach((glyph, index) => {
    d += pathData(glyph.getPath(pen, y, size).commands)
    pen += glyph.advanceWidth * scale
    if (index < glyphs.length - 1) {
      pen += font.getKerningValue(glyph, glyphs[index + 1]) * scale + tracking * size
    }
  })
  if (d.includes('NaN')) throw new Error(`The outline of "${text}" has a broken coordinate`)
  return { d, width: pen - x }
}

async function renderPng(svg, { opaque = false } = {}) {
  let image = sharp(Buffer.from(svg))
  if (opaque) image = image.flatten({ background: COLOR.page })
  return image.png({ compressionLevel: 9, palette: true, quality: 100, dither: 0 }).toBuffer()
}

// ---------------------------------------------------------------------------
// The wordmark (only with --wordmark)

function wordmarkSvg(markSource, font) {
  const capHeight = (font.tables.os2.sCapHeight / font.unitsPerEm) * WORDMARK.size
  const x = 64 + WORDMARK.gap
  const y = 32 + capHeight / 2
  const text = outline(font, WORDMARK.text, { x, y, size: WORDMARK.size, tracking: WORDMARK.tracking })
  const width = Math.ceil(x + text.width)
  const mark = innerSvg(markSource)
    .split('\n')
    .map((line) => `  ${line.trim()}`)
    .join('\n')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 64" width="${width}" height="64" fill="none" role="img" aria-label="${WORDMARK.text}">
  <title>${WORDMARK.text}</title>
  <!-- The mark, as in mark.svg. -->
${mark}
  <!-- "${WORDMARK.text}" in IBM Plex Sans SemiBold at ${WORDMARK.size} units, tracked ${WORDMARK.tracking} em, as outlines. -->
  <path fill="currentColor" d="${text.d}"/>
</svg>
`
}

// ---------------------------------------------------------------------------
// Icons

function faviconSvg(faviconSource, size) {
  const box = viewBoxOf(faviconSource)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${box.x} ${box.y} ${box.width} ${box.height}">${innerSvg(faviconSource)}</svg>`
}

/** A square of the page colour with the mark in the middle. */
function iconSvg(markSource, size) {
  const side = size * ICON_MARK_SHARE
  const offset = (size - side) / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<rect width="${size}" height="${size}" fill="${COLOR.page}"/>
<g fill="none" transform="translate(${num(offset)} ${num(offset)}) scale(${side / 64})">${inColor(innerSvg(markSource), COLOR.text)}</g>
</svg>`
}

// ---------------------------------------------------------------------------
// The link preview

/** Points at equal distances along the upper half of an ellipse, left to right. */
function pointsAlongArc({ cx, baseY, rx, ry, spacing }) {
  const steps = 20000
  const at = (t) => [cx - rx * Math.cos(t), baseY - ry * Math.sin(t)]
  const lengths = [0]
  let previous = at(0)
  for (let i = 1; i <= steps; i++) {
    const point = at((i / steps) * Math.PI)
    lengths.push(lengths[i - 1] + Math.hypot(point[0] - previous[0], point[1] - previous[1]))
    previous = point
  }
  const total = lengths[steps]
  const count = Math.round(total / spacing)
  const points = []
  let i = 0
  for (let k = 0; k <= count; k++) {
    const target = (k / count) * total
    while (i < steps && lengths[i] < target) i++
    points.push(at((i / steps) * Math.PI))
  }
  return points
}

function ogSvg(wordmarkSource, fonts) {
  const width = 1200
  const height = 630
  const margin = 80

  // A fine grid over the sky.
  const step = 30
  let grid = ''
  for (let x = step; x < width; x += step) grid += `M${x + 0.5} 0V${height}`
  for (let y = step; y < height; y += step) grid += `M0 ${y + 0.5}H${width}`

  // The horizon: the top of a very large circle, highest under the sun's path.
  const horizon = { cx: 900, apexY: 478, r: 3000 }

  // The sun's path and the sun, in the proportions of the mark's.
  const arc = { cx: horizon.cx, baseY: horizon.apexY - 22, rx: 230, ry: 330, spacing: 15 }
  const sun = { r: 46 }
  const sunCos = 11 / 23
  sun.x = arc.cx - arc.rx * sunCos
  sun.y = arc.baseY - arc.ry * Math.sqrt(1 - sunCos * sunCos)
  const dots = pointsAlongArc(arc)
    .filter(([x, y]) => Math.hypot(x - sun.x, y - sun.y) > sun.r + 9)
    .map(([x, y]) => `<circle cx="${num(x)}" cy="${num(y)}" r="2.5"/>`)
    .join('')

  // The wordmark, its mark's left edge on the margin.
  const wordmarkBox = viewBoxOf(wordmarkSource)
  const wordmarkScale = 1.5
  const wordmark = `<g fill="none" transform="translate(${margin - 4} 64) scale(${wordmarkScale})">${inColor(innerSvg(wordmarkSource), COLOR.text)}</g>`
  if (wordmarkBox.width * wordmarkScale > arc.cx - arc.rx - margin) {
    throw new Error('The wordmark is too wide for the link preview')
  }

  // The lines of text.
  const headline = ['An open-source,', 'AI-native', 'operating system']
    .map((line, index) => outline(fonts.sans500, line, { x: margin, y: 262 + index * 70, size: 58 }).d)
    .join('')
  const stage = outline(fonts.mono400, 'Early development', { x: margin, y: 472, size: 26, tracking: 0.02 }).d

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="${COLOR.page}"/>
<path d="${grid}" fill="none" stroke="${COLOR.text}" stroke-opacity=".04" stroke-width="1"/>
<circle cx="${horizon.cx}" cy="${horizon.apexY + horizon.r}" r="${horizon.r}" fill="${COLOR.surface}" stroke="${COLOR.text}" stroke-opacity=".34" stroke-width="2"/>
<g fill="${COLOR.text}" fill-opacity=".34">${dots}</g>
<circle cx="${num(sun.x)}" cy="${num(sun.y)}" r="${sun.r}" fill="${COLOR.accent}"/>
${wordmark}
<path d="${headline}" fill="${COLOR.text}"/>
<path d="${stage}" fill="${COLOR.text}"/>
</svg>`
}

// ---------------------------------------------------------------------------
// Screenshots

async function screenshotFiles(name, screensDir) {
  const source = path.join(screensDir, `${name}.png`)
  const meta = await sharp(source).metadata()
  if (meta.width !== SCREEN_WIDTH || meta.height !== SCREEN_HEIGHT) {
    throw new Error(`${source} is ${meta.width}x${meta.height}, not ${SCREEN_WIDTH}x${SCREEN_HEIGHT}`)
  }

  // Full size: the source's own pixels, stored losslessly.
  const full = await sharp(source).webp({ lossless: true, quality: 100, effort: 6 }).toBuffer()

  // Half size: scaled once, then whichever of lossless and high-quality
  // lossy is smaller.
  const half = () =>
    sharp(source).resize(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, { kernel: 'lanczos3', fit: 'fill' })
  const halfLossless = await half().webp({ lossless: true, quality: 100, effort: 6 }).toBuffer()
  const halfLossy = await half()
    .webp({ quality: SCREEN_QUALITY, effort: 6, smartSubsample: true })
    .toBuffer()

  return [
    [`${name}.webp`, halfLossy.length < halfLossless.length ? halfLossy : halfLossless],
    [`${name}@2x.webp`, full],
  ]
}

// ---------------------------------------------------------------------------
// Main

function parseArguments(argv) {
  const options = { screensDir: path.resolve(ROOT, SCREENS_DIR), wordmark: false }
  for (let i = 0; i < argv.length; i++) {
    const argument = argv[i]
    if (argument === '--wordmark') {
      options.wordmark = true
    } else if (argument === '--screens' && argv[i + 1]) {
      options.screensDir = path.resolve(process.cwd(), argv[++i])
    } else {
      throw new Error(`Unknown argument "${argument}". Usage: node scripts/make-assets.mjs [--screens <dir>] [--wordmark]`)
    }
  }
  return options
}

async function main() {
  const options = parseArguments(process.argv.slice(2))
  const written = []
  const write = async (relative, data) => {
    const target = fromRoot(relative)
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, data)
    written.push(relative)
  }

  const markSource = await readFile(fromRoot(PATHS.mark), 'utf8')
  const faviconSource = await readFile(fromRoot(PATHS.favicon), 'utf8')

  if (options.wordmark) {
    await write(PATHS.wordmark, wordmarkSvg(markSource, await loadFont('sans600')))
  }
  const wordmarkSource = await readFile(fromRoot(PATHS.wordmark), 'utf8')

  await write(`${PATHS.public}/favicon-32.png`, await renderPng(faviconSvg(faviconSource, 32)))
  await write(`${PATHS.public}/apple-touch-icon.png`, await renderPng(iconSvg(markSource, 180), { opaque: true }))
  await write(`${PATHS.public}/icon-192.png`, await renderPng(iconSvg(markSource, 192), { opaque: true }))
  await write(`${PATHS.public}/icon-512.png`, await renderPng(iconSvg(markSource, 512), { opaque: true }))

  const fonts = { sans500: await loadFont('sans500'), mono400: await loadFont('mono400') }
  await write(`${PATHS.public}/og-image.png`, await renderPng(ogSvg(wordmarkSource, fonts), { opaque: true }))

  for (const name of SCREENS) {
    for (const [file, data] of await screenshotFiles(name, options.screensDir)) {
      await write(`${PATHS.screens}/${file}`, data)
    }
  }

  for (const relative of written) {
    const target = fromRoot(relative)
    const { size } = await stat(target)
    let dimensions = ''
    if (!relative.endsWith('.svg')) {
      const meta = await sharp(target).metadata()
      dimensions = `${meta.width}x${meta.height}`
    }
    console.log(`${relative.padEnd(48)} ${dimensions.padEnd(9)} ${String(size).padStart(7)} bytes`)
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
})
