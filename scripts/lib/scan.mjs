// Reading the build output for verify.mjs: listing its files and pulling the
// addresses out of HTML, CSS and JavaScript. Everything here works on text
// with regular expressions, which is enough for the output of a bundler.

import { readdirSync } from 'node:fs'
import { join } from 'node:path'

// File types that are read as text. Anything else is checked for a zero
// byte and treated as binary when it has one.
const TEXT_EXTENSIONS = new Set([
  'html', 'css', 'js', 'mjs', 'json', 'webmanifest', 'xml', 'txt', 'svg', 'map', 'md',
])

// File types a string in the JavaScript bundle may name.
const ASSET_EXTENSION =
  /\.(?:js|mjs|css|json|webmanifest|xml|txt|html|svg|png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|mp4|webm|pdf|wasm)$/i

// Every file under a folder, as paths relative to it with forward slashes.
export function listFiles(dir, prefix = '') {
  const found = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const relative = prefix + entry.name
    if (entry.isDirectory()) found.push(...listFiles(join(dir, entry.name), `${relative}/`))
    else if (entry.isFile()) found.push(relative)
  }
  return found.sort()
}

export function extensionOf(file) {
  const name = file.slice(file.lastIndexOf('/') + 1)
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
}

export function isText(file, buffer) {
  if (TEXT_EXTENSIONS.has(extensionOf(file))) return true
  return !buffer.subarray(0, 8192).includes(0)
}

// Replaces the character references that appear in attribute values.
export function decodeEntities(text) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (whole, body) => {
    if (body[0] !== '#') return named[body.toLowerCase()] ?? whole
    const code = body[1].toLowerCase() === 'x' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
    return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : whole
  })
}

// Splits a page into its markup, its inline style sheets and its inline
// scripts. Comments are dropped, and the contents of <script> and <style>
// are taken out of the markup so that text inside them is not read as tags.
export function splitHtml(html) {
  const styles = []
  const scripts = []
  const markup = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/\1\s*>/gi, (whole, name, attributes, body) => {
      if (name.toLowerCase() === 'style') styles.push(body)
      else scripts.push(body)
      return `<${name}${attributes}></${name}>`
    })
  return { markup, styles, scripts }
}

// Every start tag in a piece of markup, with its attributes. Attribute names
// are lower-cased; values have their character references replaced.
export function parseTags(markup) {
  const tags = []
  const tagPattern = /<([a-zA-Z][a-zA-Z0-9:-]*)((?:\s(?:"[^"]*"|'[^']*'|[^'">])*)?)>/g
  const attributePattern = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  for (const tag of markup.matchAll(tagPattern)) {
    const attributes = new Map()
    for (const attribute of tag[2].matchAll(attributePattern)) {
      const name = attribute[1].toLowerCase()
      const value = attribute[2] ?? attribute[3] ?? attribute[4] ?? ''
      if (!attributes.has(name)) attributes.set(name, decodeEntities(value))
    }
    tags.push({ name: tag[1].toLowerCase(), attributes })
  }
  return tags
}

// The text of the page's <title>, or an empty string.
export function titleOf(markup) {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(markup)
  return match ? decodeEntities(match[1]).trim() : ''
}

// True when the page's content is in its HTML. It is not when the element
// the application draws itself into (id "root" or "app") is still empty:
// the ids of such a page exist only once its script has run.
export function hasRenderedBody(markup) {
  return !/<([a-z][a-z0-9]*)\b[^>]*\sid\s*=\s*["']?(?:root|app)["']?(?:\s[^>]*)?>\s*<\/\1\s*>/i.test(markup)
}

// The ids a link's fragment can point at.
export function anchorTargets(tags) {
  const ids = new Set()
  for (const tag of tags) {
    const id = tag.attributes.get('id')
    if (id) ids.add(id)
    if (tag.name === 'a' && tag.attributes.get('name')) ids.add(tag.attributes.get('name'))
  }
  return ids
}

// The addresses in a `srcset` value: each entry is an address followed by
// an optional width or density.
export function srcsetUrls(value) {
  return value
    .split(',')
    .map((entry) => entry.trim().split(/\s+/)[0])
    .filter(Boolean)
}

// The addresses a style sheet refers to with url(...) or @import "...".
export function cssUrls(css) {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const found = []
  for (const match of withoutComments.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s"']*))\s*\)/gi)) {
    found.push(match[1] ?? match[2] ?? match[3] ?? '')
  }
  for (const match of withoutComments.matchAll(/@import\s+(?:"([^"]*)"|'([^']*)')/gi)) {
    found.push(match[1] ?? match[2] ?? '')
  }
  return found.filter((address) => address !== '')
}

// The addresses a page refers to: every href, src, srcset and poster, and
// every url(...) in a style attribute. Each comes with the attribute it was
// found in, for the error message.
export function htmlReferences(tags) {
  const found = []
  for (const tag of tags) {
    for (const name of ['href', 'xlink:href', 'src', 'poster']) {
      const value = tag.attributes.get(name)
      if (value !== undefined) found.push({ address: value.trim(), where: `<${tag.name} ${name}>` })
    }
    for (const name of ['srcset', 'imagesrcset']) {
      const value = tag.attributes.get(name)
      if (value === undefined) continue
      for (const address of srcsetUrls(value)) found.push({ address, where: `<${tag.name} ${name}>` })
    }
    const style = tag.attributes.get('style')
    if (style !== undefined) {
      for (const address of cssUrls(style)) found.push({ address, where: `<${tag.name} style>` })
    }
  }
  return found
}

// The quoted strings in a script that look like paths of the site:
//   "/docs/build/"      a route: lower-case segments, with a slash at each end
//   "/og-image.png"     a file, by its extension
//   "assets/app.js"     a file in the build's assets folder
//   "./chunk.js"        a file next to the script
// A string is matched with its quotes, which may be escaped when the string
// sits inside another one (HTML kept as a string, for example).
export function scriptPaths(script) {
  const found = new Map()
  const quoted = /(\\?["'`])((?:\/|\.\.?\/|assets\/)[A-Za-z0-9._~%/@+-]*(?:[?#][A-Za-z0-9._~%/@+=&-]*)?)\1/g
  for (const match of script.matchAll(quoted)) {
    const literal = match[2]
    if (literal.startsWith('//')) continue
    const path = literal.replace(/[?#].*$/, '')
    const isFile = ASSET_EXTENSION.test(path)
    const isRoute = /^\/(?:[a-z0-9][a-z0-9-]*\/)+$/.test(path)
    if (!isFile && !isRoute) continue
    let kind = 'rooted'
    if (path.startsWith('./') || path.startsWith('../')) kind = 'beside'
    else if (path.startsWith('assets/')) kind = 'from-root'
    found.set(literal, { literal, path, kind, isRoute: isRoute && !isFile })
  }
  return [...found.values()]
}

// Every address in a text that names a host: those with a scheme, and those
// that begin with two slashes directly after a quote or a bracket.
export function hostAddresses(text) {
  const plain = text.replaceAll('\\/', '/')
  const found = []
  for (const match of plain.matchAll(/\b(?:https?|wss?|ftp):\/\/[^\s"'`<>\\)\]}]+/gi)) {
    found.push(match[0])
  }
  for (const match of plain.matchAll(/(?<=["'`(])\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d+)?(?:[/?#][^\s"'`<>\\)\]}]*)?(?=["'`)\s]|$)/gim)) {
    found.push(`https:${match[0]}`)
  }
  return found
}
