// Shared by postbuild.mjs and verify.mjs: where the project and its build
// output are, what the configuration says, the address the site is built
// for, and the pages it has.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { githubProblems, organizationAddress } from './github.mjs'

// The project folder when none is given: the folder that holds `scripts/`.
const DEFAULT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

// The placeholder the committed robots.txt carries on its "Sitemap:" line.
export const SITEMAP_MARKER = '__SITEMAP_URL__'

// A documentation page is a file in `docs/` named with lower-case letters,
// digits and hyphens. The site's own Markdown loader uses the same rule.
const DOC_FILE = /^([a-z0-9][a-z0-9-]*)\.md$/

const HOST_NAME = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i

// An error whose message is meant for the person running the script. The
// scripts print it without a stack trace.
export class SiteError extends Error {}

// Reads where the project and its build output are, from the command line
// first, then from the environment, then from where this file is.
//   --root <folder>   or KARNA_SITE_ROOT   the project folder
//   --dist <folder>   or KARNA_SITE_DIST   the build output, "<root>/dist" by default
export function readOptions(argv = process.argv.slice(2), env = process.env) {
  let values
  try {
    ;({ values } = parseArgs({
      args: argv,
      options: { root: { type: 'string' }, dist: { type: 'string' } },
      strict: true,
      allowPositionals: false,
    }))
  } catch (error) {
    throw new SiteError(`${error.message}\nOptions: --root <project folder>  --dist <build output folder>`)
  }
  const root = resolve(values.root || env.KARNA_SITE_ROOT || DEFAULT_ROOT)
  const dist = resolve(values.dist || env.KARNA_SITE_DIST || join(root, 'dist'))
  return { root, dist }
}

// Reads `site.config.json` and checks the values the scripts depend on.
export function loadConfig(root) {
  const file = join(root, 'site.config.json')
  let text
  try {
    text = readFileSync(file, 'utf8')
  } catch (error) {
    throw new SiteError(`The configuration cannot be read: ${file} (${error.code ?? error.message}).`)
  }
  let config
  try {
    config = JSON.parse(text)
  } catch (error) {
    throw new SiteError(`The configuration is not valid JSON: ${file} (${error.message}).`)
  }
  if (config === null || typeof config !== 'object' || Array.isArray(config)) {
    throw new SiteError(`The configuration must be a JSON object: ${file}.`)
  }

  const wrong = []
  if (!isWebAddress(config.website)) wrong.push('"website" must be an address such as "https://example.org"')
  if (typeof config.customDomainActive !== 'boolean') wrong.push('"customDomainActive" must be true or false')
  const domainNeeded = config.customDomainActive === true
  const domainGiven = config.customDomain !== undefined && config.customDomain !== null
  if ((domainNeeded || domainGiven) && !(typeof config.customDomain === 'string' && HOST_NAME.test(config.customDomain))) {
    wrong.push('"customDomain" must be a domain name such as "example.org", with no scheme and no path')
  }
  wrong.push(...githubProblems(config.github))
  if (wrong.length > 0) {
    throw new SiteError(`The configuration has values the build cannot use (${file}):\n  - ${wrong.join('\n  - ')}`)
  }
  return config
}

function isWebAddress(value) {
  if (typeof value !== 'string') return false
  try {
    return /^https?:$/.test(new URL(value).protocol)
  } catch {
    return false
  }
}

// Turns BASE_PATH into the form Vite uses: "/" or "/name/".
export function normaliseBase(raw) {
  const inner = String(raw ?? '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
  if (inner === '') return '/'
  const segments = inner.split('/')
  if (segments.some((segment) => !/^[A-Za-z0-9._~-]+$/.test(segment) || segment === '.' || segment === '..')) {
    throw new SiteError(`BASE_PATH is "${raw}", which is not a path such as "/" or "/website/".`)
  }
  return `/${inner}/`
}

// The full address the site is published at, without a trailing slash. For a
// project page it includes the repository name, as in
// "https://<organization>.github.io/website". SITE_URL sets it; without it
// the configured website address is used.
export function resolveSiteUrl(env, config) {
  const fromEnv = (env.SITE_URL ?? '').trim()
  const raw = fromEnv || config.website
  let url
  try {
    url = new URL(raw)
  } catch {
    throw new SiteError(`SITE_URL is "${raw}", which is not an address such as "https://example.org".`)
  }
  if (!/^https?:$/.test(url.protocol) || url.search !== '' || url.hash !== '' || url.username !== '') {
    throw new SiteError(`SITE_URL is "${raw}"; it must be an http or https address with no query and no fragment.`)
  }
  return url.origin + url.pathname.replace(/\/+$/, '')
}

// Lists the documentation pages: the slugs of the usable files in `docs/`,
// and the Markdown files whose names do not fit the rule and get no page.
export function listDocs(root) {
  let names
  try {
    names = readdirSync(join(root, 'docs'), { withFileTypes: true })
  } catch {
    return { slugs: [], skipped: [] }
  }
  const slugs = []
  const skipped = []
  for (const entry of names) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.md')) continue
    const match = DOC_FILE.exec(entry.name)
    if (match) slugs.push(match[1])
    else skipped.push(entry.name)
  }
  return { slugs: slugs.sort(), skipped: skipped.sort() }
}

// Every address of the site, as a path that starts and ends with a slash.
export function listRoutes(slugs) {
  return ['/', '/docs/', ...slugs.map((slug) => `/docs/${slug}/`)]
}

// The file in the build output that answers a route.
export function routeFile(dist, route) {
  return join(dist, ...route.split('/').filter(Boolean), 'index.html')
}

// The same file as a path relative to the build output, with forward slashes.
export function routePage(route) {
  return `${route.slice(1)}index.html`
}

// The public address of a route.
export function routeUrl(siteUrl, route) {
  return siteUrl + route
}

// Gathers everything both scripts need to know about the project.
export function loadSite(options, env = process.env) {
  const config = loadConfig(options.root)
  const base = normaliseBase(env.BASE_PATH)
  const siteUrl = resolveSiteUrl(env, config)
  const { slugs, skipped } = listDocs(options.root)
  const routes = listRoutes(slugs)

  // Things that are probably mistakes but do not stop the build.
  const notes = []
  for (const name of skipped) {
    notes.push(`docs/${name} gets no page: a page's file name is lower-case letters, digits and hyphens, ending in ".md".`)
  }
  const sitePath = `${new URL(siteUrl).pathname.replace(/\/+$/, '')}/`
  if (sitePath !== base) {
    notes.push(
      `SITE_URL (${siteUrl}) has the path "${sitePath}" but BASE_PATH is "${base}". ` +
        'The addresses in the sitemap and the canonical links will not be where the files are served.',
    )
  }
  if (config.customDomainActive && base !== '/') {
    notes.push(`The custom domain is active, which serves the site at "/", but BASE_PATH is "${base}".`)
  }

  return {
    root: options.root,
    dist: options.dist,
    config,
    base,
    siteUrl,
    slugs,
    routes,
    notes,
    sitemapUrl: `${siteUrl}/sitemap.xml`,
    // The address of the project's organisation on GitHub, or null while
    // none is configured.
    organization: organizationAddress(config.github),
    customDomain: config.customDomainActive ? config.customDomain : null,
  }
}

// True when the build output has the page the build always produces.
export function hasBuild(dist) {
  return existsSync(join(dist, 'index.html'))
}

// Runs a script's main function and turns an expected failure into a clear
// message and a non-zero exit code.
export function runScript(name, main) {
  try {
    process.exitCode = main() ?? 0
  } catch (error) {
    if (!(error instanceof SiteError)) throw error
    console.error(`${name}: ${error.message}`)
    process.exitCode = 1
  }
}
