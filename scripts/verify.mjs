// Checks the finished build output before it is published, and lists every
// problem it finds. Run after the build:
//
//   node scripts/verify.mjs [--root <project folder>] [--dist <build output folder>]
//
// It reads BASE_PATH and SITE_URL from the environment and must be given the
// same values as the build it checks. It exits with 1 when there is at least
// one problem and with 0 otherwise; warnings do not change the exit code.

import { readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { gzipSync } from 'node:zlib'
import {
  anchorTargets,
  cssUrls,
  extensionOf,
  hasRenderedBody,
  hostAddresses,
  htmlReferences,
  isText,
  listFiles,
  parseTags,
  scriptPaths,
  splitHtml,
  titleOf,
} from './lib/scan.mjs'
import { SITEMAP_MARKER, SiteError, hasBuild, loadSite, readOptions, routePage, routeUrl, runScript } from './lib/site.mjs'

// Words that must not be in any shipped file. A word written in capitals is
// matched exactly as written; the others are matched in any letter case.
const FORBIDDEN_WORDS = ['YOUR_', 'TODO', 'FIXME', 'lorem', 'example.com', 'localhost', '127.0.0.1']

// The one host outside the site that shipped files may link to, and only for
// addresses under the organisation named in site.config.json. While no
// organisation is named there, no address on this host may be shipped at all.
const REPOSITORY_HOST = 'github.com'

// Hosts that appear only inside identifiers (XML namespaces and metadata
// vocabularies). Nothing is ever fetched from them.
const IDENTIFIER_HOSTS = ['www.w3.org', 'schema.org', 'ogp.me', 'www.sitemaps.org']

// Addresses that a library writes into its own messages, shown to a developer
// and never fetched. Each entry is the beginning of an address.
//   https://react.dev/errors/   the page React's error messages name
const LIBRARY_MESSAGE_ADDRESSES = ['https://react.dev/errors/']

// Strings in the JavaScript that look like paths of the site but are not,
// written exactly as they appear in the bundle. Empty unless one turns up.
const IGNORED_SCRIPT_PATHS = []

// Above this much gzipped JavaScript the script prints a warning. The first
// budget is for the scripts a page runs as soon as it loads: the ones its
// HTML names and everything they import. The second is for any one script
// fetched later with import(), such as the 3D scene with three.js, which
// is loaded only after the text of the page is on the screen.
const SCRIPT_BUDGET_BYTES = 120_000
const LATER_SCRIPT_BUDGET_BYTES = 200_000

// The metadata every page must carry besides its title, description,
// canonical link, manifest link and icon link.
const REQUIRED_SOCIAL_TAGS = [
  'og:title',
  'og:description',
  'og:type',
  'og:url',
  'og:image',
  'twitter:card',
  'twitter:title',
  'twitter:description',
  'twitter:image',
]

// Collects problems under headings, and warnings beside them.
function createReport() {
  const sections = new Map()
  const warnings = []
  return {
    warnings,
    problem(section, file, message) {
      if (!sections.has(section)) sections.set(section, new Map())
      const messages = sections.get(section)
      if (!messages.has(message)) messages.set(message, [])
      if (file !== null && !messages.get(message).includes(file)) messages.get(message).push(file)
    },
    warn(message) {
      warnings.push(message)
    },
    count() {
      let total = 0
      for (const messages of sections.values()) total += messages.size
      return total
    },
    // One line per problem. The same problem in several files is one line.
    lines() {
      const lines = []
      for (const [section, messages] of sections) {
        lines.push(`${section}`)
        for (const [message, files] of messages) {
          const shown = files.slice(0, 3).join(', ')
          const more = files.length > 3 ? ` and ${files.length - 3} more` : ''
          lines.push(files.length === 0 ? `  - ${message}` : `  - ${shown}${more}: ${message}`)
        }
      }
      return lines
    },
  }
}

// Reads the build output: the list of files, their contents on demand, and
// what each HTML page contains.
function readBuild(dist) {
  const files = listFiles(dist)
  const fileSet = new Set(files)
  const buffers = new Map()
  const read = (file) => {
    if (!buffers.has(file)) buffers.set(file, readFileSync(join(dist, ...file.split('/'))))
    return buffers.get(file)
  }
  const pages = new Map()
  for (const file of files) {
    if (extensionOf(file) !== 'html') continue
    const { markup, styles, scripts } = splitHtml(read(file).toString('utf8'))
    const tags = parseTags(markup)
    pages.set(file, {
      tags,
      styles,
      scripts,
      title: titleOf(markup),
      ids: anchorTargets(tags),
      rendered: hasRenderedBody(markup),
    })
  }
  const topFolders = new Set(files.filter((file) => file.includes('/')).map((file) => file.split('/')[0]))
  return { files, fileSet, read, pages, topFolders }
}

// The file that answers a path of the site, or null. A path that ends with
// a slash, or names a folder, is answered by the folder's index.html.
function findTarget(build, relative) {
  if (relative === '' || relative.endsWith('/')) {
    return build.fileSet.has(`${relative}index.html`) ? `${relative}index.html` : null
  }
  if (build.fileSet.has(relative)) return relative
  return build.fileSet.has(`${relative}/index.html`) ? `${relative}/index.html` : null
}

// Works out what an address found in a file points at:
//   skip      nothing to check (an empty value, a data: or mailto: address)
//   outside   another host; the host check deals with it
//   problem   an address that cannot be right, with the reason
//   inside    a path within the build output, with the fragment if any
function locate(site, address, fromFile) {
  if (address === '' || /^(?:data|blob|mailto|tel|sms|javascript|about):/i.test(address)) return { type: 'skip' }

  let path = address
  let fragment = null
  const hashAt = path.indexOf('#')
  if (hashAt >= 0) {
    fragment = path.slice(hashAt + 1)
    path = path.slice(0, hashAt)
  }
  const queryAt = path.indexOf('?')
  if (queryAt >= 0) path = path.slice(0, queryAt)

  const decode = (text) => {
    try {
      return decodeURIComponent(text)
    } catch {
      return text
    }
  }

  // A full address: it is the site's own when it begins with SITE_URL.
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('//')) {
    let url
    try {
      url = new URL(path.startsWith('//') ? `https:${path}` : path)
    } catch {
      return { type: 'problem', reason: 'is not a valid address' }
    }
    const home = new URL(`${site.siteUrl}/`)
    if (url.origin !== home.origin) return { type: 'outside' }
    if (`${url.pathname}/` === home.pathname) return { type: 'inside', relative: '', fragment }
    if (!url.pathname.startsWith(home.pathname)) {
      return { type: 'problem', reason: `is on the site's host but not under the site's address (${site.siteUrl}/)` }
    }
    return { type: 'inside', relative: decode(url.pathname.slice(home.pathname.length)), fragment }
  }

  // A path: one that starts with a slash must start with the base path;
  // any other is read from the folder of the file it was found in.
  const servedAt = site.base + fromFile
  let absolute = servedAt
  if (path !== '') absolute = path.startsWith('/') ? posix.normalize(path) : posix.join(posix.dirname(servedAt), path)
  if (`${absolute}/` === site.base) return { type: 'inside', relative: '', fragment }
  if (!absolute.startsWith(site.base)) {
    return { type: 'problem', reason: `does not start with the base path "${site.base}"` }
  }
  return { type: 'inside', relative: decode(absolute.slice(site.base.length)), fragment }
}

// Every route has its page, and the files the build always adds are there.
function checkRoutes(site, build, report) {
  for (const route of site.routes) {
    const page = routePage(route)
    if (!build.fileSet.has(page)) report.problem('Pages', null, `${page} is missing: the route ${route} has no page`)
  }
  if (!build.fileSet.has('404.html')) report.problem('Pages', null, '404.html is missing')
  if (!build.fileSet.has('.nojekyll')) report.problem('Pages', null, '.nojekyll is missing')
}

// The sitemap lists exactly the routes, as full addresses.
function checkSitemap(site, build, report) {
  if (!build.fileSet.has('sitemap.xml')) {
    report.problem('Sitemap', null, 'sitemap.xml is missing')
    return
  }
  const xml = build.read('sitemap.xml').toString('utf8')
  const listed = [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((match) =>
    match[1].replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&amp;', '&'),
  )
  const expected = site.routes.map((route) => routeUrl(site.siteUrl, route))
  for (const address of expected) {
    if (!listed.includes(address)) report.problem('Sitemap', 'sitemap.xml', `does not list ${address}`)
  }
  for (const address of new Set(listed)) {
    if (!expected.includes(address)) {
      report.problem('Sitemap', 'sitemap.xml', `lists ${address}, which is not a route of this build`)
    }
  }
  if (new Set(listed).size !== listed.length) report.problem('Sitemap', 'sitemap.xml', 'lists an address more than once')
}

// robots.txt names the sitemap by its full address.
function checkRobots(site, build, report) {
  if (!build.fileSet.has('robots.txt')) {
    report.problem('robots.txt', null, 'robots.txt is missing')
    return
  }
  const text = build.read('robots.txt').toString('utf8')
  if (text.includes(SITEMAP_MARKER)) {
    report.problem('robots.txt', 'robots.txt', `still carries the marker ${SITEMAP_MARKER}; the post-build step has not run`)
  }
  const lines = [...text.matchAll(/^[ \t]*Sitemap[ \t]*:[ \t]*(.*?)[ \t]*$/gim)].map((match) => match[1])
  if (lines.length !== 1 || lines[0] !== site.sitemapUrl) {
    const found = lines.length === 0 ? 'no "Sitemap:" line' : `"Sitemap: ${lines.join('" and "Sitemap: ')}"`
    report.problem('robots.txt', 'robots.txt', `must have the one line "Sitemap: ${site.sitemapUrl}"; it has ${found}`)
  }
}

// CNAME is there exactly when the custom domain is active, and holds
// exactly the domain.
function checkCname(site, build, report) {
  const present = build.fileSet.has('CNAME')
  if (site.customDomain === null) {
    if (present) {
      report.problem('CNAME', 'CNAME', 'is present although the custom domain is not active (customDomainActive is false)')
    }
    return
  }
  if (!present) {
    report.problem('CNAME', null, `CNAME is missing although the custom domain ${site.customDomain} is active`)
    return
  }
  const text = build.read('CNAME').toString('utf8')
  if (text !== site.customDomain && text !== `${site.customDomain}\n`) {
    report.problem('CNAME', 'CNAME', `must contain exactly "${site.customDomain}"; it contains ${JSON.stringify(text.trim())}`)
  }
}

// Checks one address found in a file: that it points at a file of the build
// and, where the target page's content is in its HTML, that the anchor is
// there.
function checkReference(site, build, report, counts, file, where, address) {
  const place = locate(site, address, file)
  if (place.type === 'skip' || place.type === 'outside') return
  counts.references += 1
  const shown = `${where} "${address}"`
  if (place.type === 'problem') {
    report.problem('Links and assets', file, `${shown} ${place.reason}`)
    return
  }
  const target = findTarget(build, place.relative)
  if (target === null) {
    report.problem('Links and assets', file, `${shown} does not resolve to a file in the build output`)
    return
  }
  if (place.fragment === null || place.fragment === '' || place.fragment === 'top') return
  const page = build.pages.get(target)
  if (page === undefined) return
  if (!page.rendered) {
    counts.anchorsNotChecked += 1
    return
  }
  let id = place.fragment
  try {
    id = decodeURIComponent(id)
  } catch {
    // Keep the fragment as written.
  }
  if (!page.ids.has(id)) report.problem('Links and assets', file, `${shown} points at an anchor that ${target} does not have`)
}

// Checks the paths written as strings in a script.
function checkScriptPaths(site, build, report, counts, file, script) {
  for (const entry of scriptPaths(script)) {
    if (IGNORED_SCRIPT_PATHS.includes(entry.literal)) continue
    let candidates
    if (entry.kind === 'beside') {
      candidates = [posix.join(posix.dirname(file), entry.path)]
    } else if (entry.kind === 'from-root') {
      candidates = [entry.path]
    } else {
      // A path that starts with a slash is either a full path, base path
      // included, or one the application joins to the base path itself.
      candidates = [entry.path.slice(1)]
      if (site.base !== '/' && entry.path.startsWith(site.base)) candidates.unshift(entry.path.slice(site.base.length))
    }
    // A route-shaped string counts only when it starts in a folder the build has.
    if (entry.isRoute && !candidates.some((candidate) => build.topFolders.has(candidate.split('/')[0]))) continue
    counts.references += 1
    if (!candidates.some((candidate) => findTarget(build, candidate) !== null)) {
      report.problem(
        'Links and assets',
        file,
        `the string "${entry.literal}" looks like a path of the site but does not resolve to a file in the build output`,
      )
    }
  }
}

// Checks the web manifest: that it is valid, and that its icons and its
// start address are in the build.
function checkManifest(site, build, report, counts, file) {
  let manifest
  try {
    manifest = JSON.parse(build.read(file).toString('utf8'))
  } catch (error) {
    report.problem('Links and assets', file, `is not valid JSON (${error.message})`)
    return
  }
  const icons = [
    ...(Array.isArray(manifest.icons) ? manifest.icons : []),
    ...(Array.isArray(manifest.screenshots) ? manifest.screenshots : []),
    ...(Array.isArray(manifest.shortcuts) ? manifest.shortcuts.flatMap((shortcut) => shortcut.icons ?? []) : []),
  ]
  for (const icon of icons) {
    if (typeof icon?.src === 'string') checkReference(site, build, report, counts, file, 'icon', icon.src)
  }
  for (const key of ['start_url', 'scope']) {
    if (typeof manifest[key] === 'string') checkReference(site, build, report, counts, file, key, manifest[key])
  }
}

// Every internal link and every asset that the pages, style sheets, scripts
// and manifest refer to is a file of the build.
function checkLinks(site, build, report) {
  const counts = { references: 0, anchorsNotChecked: 0, html: 0, css: 0, js: 0 }
  for (const [file, page] of build.pages) {
    counts.html += 1
    const references = htmlReferences(page.tags)
    for (const { address, where } of references) {
      checkReference(site, build, report, counts, file, where, address)
      // 404.html answers addresses at any depth, so a relative address in
      // it points somewhere different each time.
      if (file === '404.html' && /^(?![a-z][a-z0-9+.-]*:|\/|#)/i.test(address) && address !== '') {
        report.warn(`404.html: ${where} "${address}" is relative; the page is served for addresses at any depth.`)
      }
    }
    for (const style of page.styles) {
      for (const address of cssUrls(style)) checkReference(site, build, report, counts, file, 'url()', address)
    }
    for (const script of page.scripts) checkScriptPaths(site, build, report, counts, file, script)
  }
  for (const file of build.files) {
    const extension = extensionOf(file)
    if (extension === 'css') {
      counts.css += 1
      for (const address of cssUrls(build.read(file).toString('utf8'))) {
        checkReference(site, build, report, counts, file, 'url()', address)
      }
    } else if (extension === 'js' || extension === 'mjs') {
      counts.js += 1
      checkScriptPaths(site, build, report, counts, file, build.read(file).toString('utf8'))
    } else if (extension === 'webmanifest') {
      checkManifest(site, build, report, counts, file)
    }
  }
  return counts
}

// Every page of the site carries the metadata search engines and link
// previews read, and the addresses in it are right for this build.
function checkMetadata(site, build, report) {
  const routeUrls = new Set(site.routes.map((route) => new URL(routeUrl(site.siteUrl, route)).href))
  const isRouteUrl = (address) => {
    try {
      return routeUrls.has(new URL(address).href)
    } catch {
      return false
    }
  }

  for (const route of site.routes) {
    const file = routePage(route)
    const page = build.pages.get(file)
    if (page === undefined) continue
    const missing = (what) => report.problem('Metadata', file, `has no ${what}`)
    const meta = (key) => {
      const tag = page.tags.find(
        (candidate) =>
          candidate.name === 'meta' &&
          (candidate.attributes.get('name') === key || candidate.attributes.get('property') === key),
      )
      return (tag?.attributes.get('content') ?? '').trim()
    }
    const link = (relation) => {
      const tag = page.tags.find(
        (candidate) =>
          candidate.name === 'link' &&
          (candidate.attributes.get('rel') ?? '').toLowerCase().split(/\s+/).includes(relation),
      )
      return (tag?.attributes.get('href') ?? '').trim()
    }

    if (page.title === '') missing('<title>')
    if (meta('description') === '') missing('<meta name="description">')
    for (const key of REQUIRED_SOCIAL_TAGS) {
      if (meta(key) === '') missing(`"${key}" tag`)
    }
    if (link('manifest') === '') missing('<link rel="manifest">')
    if (link('icon') === '') missing('<link rel="icon">')

    const canonical = link('canonical')
    if (canonical === '') missing('<link rel="canonical">')
    else if (!isRouteUrl(canonical)) {
      report.problem('Metadata', file, `canonical link "${canonical}" is not the address of a page of this build (the home page is ${site.siteUrl}/)`)
    }
    const shared = meta('og:url')
    if (shared !== '' && !isRouteUrl(shared)) {
      report.problem('Metadata', file, `og:url "${shared}" is not the address of a page of this build (the home page is ${site.siteUrl}/)`)
    }

    // The preview image must be a full address, because the services that
    // read it do not resolve relative ones, and the file must be in the build.
    for (const key of ['og:image', 'twitter:image']) {
      const image = meta(key)
      if (image === '') continue
      const place = /^https?:\/\//i.test(image) ? locate(site, image, file) : { type: 'relative' }
      if (place.type === 'relative') {
        report.problem('Metadata', file, `${key} "${image}" must be a full address beginning with ${site.siteUrl}/`)
      } else if (place.type !== 'inside') {
        report.problem('Metadata', file, `${key} "${image}" is not under the site's address (${site.siteUrl}/)`)
      } else if (findTarget(build, place.relative) === null) {
        report.problem('Metadata', file, `${key} "${image}" does not resolve to a file in the build output`)
      }
    }
  }

  const notFound = build.pages.get('404.html')
  if (notFound !== undefined && notFound.title === '') report.problem('Metadata', '404.html', 'has no <title>')
}

// The contents of every text file of the build, for the two checks that
// read all of them.
function* textFiles(build) {
  for (const file of build.files) {
    const buffer = build.read(file)
    if (isText(file, buffer)) yield [file, buffer.toString('utf8')]
  }
}

// No shipped file contains a word that marks unfinished or local-only work.
function checkWords(build, report) {
  for (const [file, text] of textFiles(build)) {
    for (const word of FORBIDDEN_WORDS) {
      const exact = word !== word.toLowerCase()
      const haystack = exact ? text : text.toLowerCase()
      const needle = exact ? word : word.toLowerCase()
      const first = haystack.indexOf(needle)
      if (first < 0) continue
      const times = haystack.split(needle).length - 1
      const around = text.slice(Math.max(0, first - 30), first + needle.length + 30).replace(/\s+/g, ' ')
      report.problem(
        'Forbidden words',
        file,
        `contains "${word}" ${times === 1 ? 'once' : `${times} times`} (first: ...${around}...)`,
      )
    }
  }
}

// The addresses set under "documents" and "community" in site.config.json.
// The site links to exactly these, so they are allowed on any host but
// github.com, where the organisation rule decides.
function configuredLinks(config) {
  const links = new Set()
  for (const group of [config.documents, config.community]) {
    for (const value of Object.values(group ?? {})) {
      if (typeof value !== 'string') continue
      try {
        links.add(new URL(value).href)
      } catch {
        // Not an address; the site shows no link for it.
      }
    }
  }
  return links
}

// No shipped file names a host other than the site's own, the project's
// organisation on GitHub, the links set in the configuration and the
// identifier hosts.
function checkHosts(site, build, report) {
  const own = new Set([new URL(site.siteUrl).host, new URL(site.config.website).host])
  if (typeof site.config.customDomain === 'string') own.add(site.config.customDomain.toLowerCase())
  const configured = configuredLinks(site.config)
  // The path every allowed GitHub address begins with: "/<organization>".
  // GitHub does not tell upper case from lower case in it.
  const organizationPath = site.organization === null ? null : new URL(site.organization).pathname.toLowerCase()

  for (const [file, whole] of textFiles(build)) {
    // A comment in a style sheet (a licence notice, for example) is not a
    // reference: nothing in it is fetched or shown as a link.
    const text = extensionOf(file) === 'css' ? whole.replace(/\/\*[\s\S]*?\*\//g, '') : whole
    const seen = new Set()
    for (const raw of hostAddresses(text)) {
      const address = raw.replace(/[.,;:!?]+$/, '')
      if (LIBRARY_MESSAGE_ADDRESSES.some((start) => address.startsWith(start))) continue
      let url
      try {
        url = new URL(address)
      } catch {
        continue
      }
      const host = url.host.toLowerCase()
      if (host === '' || own.has(host) || IDENTIFIER_HOSTS.includes(host)) continue
      if (host === REPOSITORY_HOST) {
        const path = url.pathname.toLowerCase()
        const underOrganization =
          organizationPath !== null &&
          url.protocol === 'https:' &&
          (path === organizationPath || path.startsWith(`${organizationPath}/`))
        if (underOrganization || seen.has(address)) continue
        seen.add(address)
        report.problem(
          'Third-party hosts',
          file,
          organizationPath === null
            ? `links to ${address}, but no ${REPOSITORY_HOST} address may be shipped while "github.organization" in site.config.json is null`
            : `links to ${address}, which is on ${REPOSITORY_HOST} but not under the configured organisation (${site.organization}/)`,
        )
        continue
      }
      if (configured.has(url.href)) continue
      if (seen.has(host)) continue
      seen.add(host)
      report.problem('Third-party hosts', file, `refers to the third-party host ${host} (${address})`)
    }
  }
}

// The addresses a script imports with an import or export statement:
// `import"./a.js"`, `import{x}from"./a.js"`, `export*from"./a.js"`. An
// import() call is not one of them: what it names is fetched later.
function staticImports(script) {
  const found = []
  const pattern = /(?:^|[;}\s])(?:import|export)\s*(?:[\w$*{}\s,]*?\bfrom\s*)?(["'`])([^"'`]+)\1/g
  for (const match of script.matchAll(pattern)) found.push(match[2])
  return found
}

// The scripts in dist/assets that the home page runs as soon as it loads:
// those named by its <script src> tags, and every script they import with a
// statement, at any depth.
function initialScripts(site, build) {
  const initial = new Set()
  const queue = []
  const add = (file) => {
    if (file === null || initial.has(file) || !build.fileSet.has(file)) return
    initial.add(file)
    queue.push(file)
  }
  for (const tag of build.pages.get('index.html')?.tags ?? []) {
    const src = tag.name === 'script' ? tag.attributes.get('src') : undefined
    if (src === undefined) continue
    const place = locate(site, src.trim(), 'index.html')
    add(place.type === 'inside' ? place.relative : null)
  }
  while (queue.length > 0) {
    const file = queue.shift()
    for (const address of staticImports(build.read(file).toString('utf8'))) {
      if (address.startsWith('./') || address.startsWith('../')) add(posix.join(posix.dirname(file), address))
    }
  }
  return initial
}

// The gzipped size of the scripts and of the style sheets in dist/assets,
// with the scripts split into those that run at once and those loaded later.
function measureAssets(site, build, report) {
  const sizes = {
    js: { files: 0, bytes: 0 },
    initial: { files: 0, bytes: 0 },
    later: { files: 0, bytes: 0, largest: { file: '', bytes: 0 } },
    css: { files: 0, bytes: 0 },
  }
  const initial = initialScripts(site, build)
  let largestInitial = { file: '', bytes: 0 }
  for (const file of build.files) {
    if (!file.startsWith('assets/')) continue
    const extension = extensionOf(file)
    const kind = extension === 'js' || extension === 'mjs' ? 'js' : extension === 'css' ? 'css' : null
    if (kind === null) continue
    const bytes = gzipSync(build.read(file), { level: 9 }).length
    sizes[kind].files += 1
    sizes[kind].bytes += bytes
    if (kind !== 'js') continue
    if (initial.has(file)) {
      sizes.initial.files += 1
      sizes.initial.bytes += bytes
      if (bytes > largestInitial.bytes) largestInitial = { file, bytes }
    } else {
      sizes.later.files += 1
      sizes.later.bytes += bytes
      if (bytes > sizes.later.largest.bytes) sizes.later.largest = { file, bytes }
    }
  }
  if (sizes.initial.bytes > SCRIPT_BUDGET_BYTES) {
    report.warn(
      `The JavaScript a page runs at once is ${kilobytes(sizes.initial.bytes)} gzipped, above the budget of ${kilobytes(SCRIPT_BUDGET_BYTES)}. ` +
        `The largest file is ${largestInitial.file} (${kilobytes(largestInitial.bytes)}).`,
    )
  }
  if (sizes.later.largest.bytes > LATER_SCRIPT_BUDGET_BYTES) {
    report.warn(
      `${sizes.later.largest.file}, a script loaded later, is ${kilobytes(sizes.later.largest.bytes)} gzipped, ` +
        `above the budget of ${kilobytes(LATER_SCRIPT_BUDGET_BYTES)} for one such script.`,
    )
  }
  return sizes
}

function kilobytes(bytes) {
  return `${(bytes / 1000).toFixed(1)} kB`
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`
}

function main() {
  const options = readOptions()
  if (!hasBuild(options.dist)) {
    throw new SiteError(`${join(options.dist, 'index.html')} is missing. Run the build first.`)
  }
  const site = loadSite(options)
  const build = readBuild(site.dist)
  const report = createReport()
  for (const note of site.notes) report.warn(note)

  checkRoutes(site, build, report)
  checkSitemap(site, build, report)
  checkRobots(site, build, report)
  checkCname(site, build, report)
  const counts = checkLinks(site, build, report)
  checkMetadata(site, build, report)
  checkWords(build, report)
  checkHosts(site, build, report)
  const sizes = measureAssets(site, build, report)

  console.log(`verify: ${site.dist}`)
  console.log(`  base path     ${site.base}`)
  console.log(`  site address  ${site.siteUrl}`)
  console.log(`  routes        ${site.routes.length}`)
  console.log(`  files         ${build.files.length}`)
  console.log(
    `  references    ${counts.references} checked in ${plural(counts.html, 'HTML file', 'HTML files')}, ` +
      `${plural(counts.css, 'style sheet', 'style sheets')} and ${plural(counts.js, 'script', 'scripts')}`,
  )
  if (counts.anchorsNotChecked > 0) {
    console.log(
      `  anchors       ${counts.anchorsNotChecked} not checked: the page they point at is drawn by its script, so its ids are not in the HTML`,
    )
  }
  console.log(`  JavaScript    ${kilobytes(sizes.js.bytes)} gzipped in ${plural(sizes.js.files, 'file', 'files')}`)
  console.log(`    at once     ${kilobytes(sizes.initial.bytes)} gzipped in ${plural(sizes.initial.files, 'file', 'files')}`)
  const largestLater = sizes.later.files > 0 ? `; the largest is ${sizes.later.largest.file} (${kilobytes(sizes.later.largest.bytes)})` : ''
  console.log(`    later       ${kilobytes(sizes.later.bytes)} gzipped in ${plural(sizes.later.files, 'file', 'files')}${largestLater}`)
  console.log(`  CSS           ${kilobytes(sizes.css.bytes)} gzipped in ${plural(sizes.css.files, 'file', 'files')}`)
  for (const warning of report.warnings) console.log(`  warning: ${warning}`)

  const problems = report.count()
  if (problems === 0) {
    console.log('verify: no problems found')
    return 0
  }
  console.error(`verify: ${plural(problems, 'problem', 'problems')} found`)
  for (const line of report.lines()) console.error(line)
  return 1
}

runScript('verify', main)
