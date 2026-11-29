// Finishes the build output so that a plain static host such as GitHub Pages
// can serve it. Run after `vite build`:
//
//   node scripts/postbuild.mjs [--root <project folder>] [--dist <build output folder>]
//
// It reads BASE_PATH and SITE_URL from the environment, as the build does.
// What it writes:
//   <route>/index.html  a copy of index.html for every route, so that every
//                       address answers with the application
//   404.html            the same copy, served for any other address
//   sitemap.xml         every route as a full address
//   CNAME               only when the custom domain is active
//   .nojekyll           so that files beginning with an underscore are served
//   robots.txt          with the full address of the sitemap

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { SITEMAP_MARKER, SiteError, hasBuild, loadSite, readOptions, routeFile, routeUrl, runScript } from './lib/site.mjs'

// The robots.txt written when the build output has none.
const DEFAULT_ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${SITEMAP_MARKER}\n`

function escapeXml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

// Writes the application's page wherever a route has no page of its own.
// A page that is already there (one rendered ahead of time) is left alone.
function writeRoutePages(site, shell) {
  let written = 0
  let kept = 0
  for (const route of site.routes) {
    if (route === '/') continue
    const file = routeFile(site.dist, route)
    if (existsSync(file)) {
      kept += 1
      continue
    }
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, shell)
    written += 1
  }
  return { written, kept }
}

function writeNotFoundPage(site, shell) {
  const file = join(site.dist, '404.html')
  if (existsSync(file)) return 'already present, left alone'
  writeFileSync(file, shell)
  return 'written'
}

function writeSitemap(site) {
  const entries = site.routes.map((route) => `  <url><loc>${escapeXml(routeUrl(site.siteUrl, route))}</loc></url>`)
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${entries.join('\n')}\n` +
    '</urlset>\n'
  writeFileSync(join(site.dist, 'sitemap.xml'), xml)
}

// GitHub Pages treats a CNAME file as the site's domain. One is written only
// when the domain is in use; a file left from elsewhere is removed, because
// it would send visitors to a domain that does not answer.
function writeCname(site) {
  const file = join(site.dist, 'CNAME')
  if (site.customDomain !== null) {
    writeFileSync(file, `${site.customDomain}\n`)
    return site.customDomain
  }
  if (existsSync(file)) {
    rmSync(file)
    return 'removed (the custom domain is not active)'
  }
  return 'not written (the custom domain is not active)'
}

// Puts the sitemap's full address on the "Sitemap:" line of robots.txt.
function writeRobots(site) {
  const file = join(site.dist, 'robots.txt')
  const before = existsSync(file) ? readFileSync(file, 'utf8') : DEFAULT_ROBOTS
  const line = `Sitemap: ${site.sitemapUrl}`
  const sitemapLine = /^[ \t]*Sitemap[ \t]*:.*$/gim
  let after
  if (sitemapLine.test(before)) {
    let first = true
    // The first "Sitemap:" line becomes the address; any other is dropped.
    after = before.replace(/^[ \t]*Sitemap[ \t]*:.*(?:\r?\n|$)/gim, (match) => {
      if (!first) return ''
      first = false
      return line + (/\n$/.test(match) ? '\n' : '')
    })
  } else {
    after = `${before.replace(/\s*$/, '')}\n\n${line}\n`
  }
  if (!after.endsWith('\n')) after += '\n'
  writeFileSync(file, after)
  return line
}

function main() {
  const options = readOptions()
  if (!hasBuild(options.dist)) {
    throw new SiteError(`${join(options.dist, 'index.html')} is missing. Run the build (vite build) first.`)
  }
  const site = loadSite(options)
  const shell = readFileSync(join(site.dist, 'index.html'))

  const pages = writeRoutePages(site, shell)
  const notFound = writeNotFoundPage(site, shell)
  writeSitemap(site)
  const cname = writeCname(site)
  writeFileSync(join(site.dist, '.nojekyll'), '')
  const robots = writeRobots(site)

  const documents = site.slugs.length
  console.log(`postbuild: ${site.dist}`)
  console.log(`  base path     ${site.base}`)
  console.log(`  site address  ${site.siteUrl}`)
  console.log(`  routes        ${site.routes.length} (${documents} documentation ${documents === 1 ? 'page' : 'pages'})`)
  console.log(`  pages         ${pages.written} written, ${pages.kept} already present and left alone`)
  console.log(`  404.html      ${notFound}`)
  console.log(`  sitemap.xml   ${site.routes.length} addresses`)
  console.log(`  CNAME         ${cname}`)
  console.log('  .nojekyll     written')
  console.log(`  robots.txt    ${robots}`)
  for (const note of site.notes) console.log(`  note: ${note}`)
  return 0
}

runScript('postbuild', main)
