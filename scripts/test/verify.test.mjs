// Tests of scripts/verify.mjs: a build that is right passes, and each kind
// of problem is found and named.

import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { ACTIVE_DOMAIN, GITHUB_WITH_ORGANIZATION, ORGANIZATION_URL, PROJECT_PAGE, REPOSITORY, makeProject, shellHtml } from './helpers.mjs'

const projects = []

// A project whose build output has been through the post-build step.
function builtProject(options) {
  const made = makeProject(options)
  projects.push(made)
  const result = made.postbuild()
  assert.equal(result.status, 0, result.output)
  return made
}
afterEach(() => {
  while (projects.length > 0) projects.pop().cleanup()
})

function assertPasses(site, runOptions) {
  const result = site.verify(runOptions)
  assert.equal(result.status, 0, result.output)
  assert.match(result.stdout, /verify: no problems found/)
  return result
}

function assertFails(site, pattern, runOptions) {
  const result = site.verify(runOptions)
  assert.equal(result.status, 1, result.output)
  assert.match(result.stderr, /verify: \d+ problems? found/)
  assert.match(result.stderr, pattern)
  return result
}

// Writes the same page to the home route and to every copy of it.
function writeEveryPage(site, html) {
  for (const page of ['index.html', '404.html', 'docs/index.html', 'docs/build/index.html', 'docs/getting-started/index.html']) {
    site.write(`dist/${page}`, html)
  }
}

test('passes on a good build at the root of a domain', () => {
  const site = builtProject()
  const result = assertPasses(site)
  assert.match(result.stdout, /routes\s+4/)
  assert.match(result.stdout, /JavaScript\s+\d+\.\d kB gzipped in 2 files/)
  // app.js is named by the page; chunk.js is fetched by import() and so later.
  assert.match(result.stdout, /at once\s+\d+\.\d kB gzipped in 1 file\b/)
  assert.match(result.stdout, /later\s+\d+\.\d kB gzipped in 1 file; the largest is assets\/chunk\.js/)
  assert.match(result.stdout, /CSS\s+\d+\.\d kB gzipped in 1 file\b/)
  assert.doesNotMatch(result.stdout, /warning:/)
})

test('passes on a good build under a base path', () => {
  const site = builtProject(PROJECT_PAGE)
  assertPasses(site)
})

test('passes with the custom domain active and its CNAME in place', () => {
  const site = builtProject({ config: ACTIVE_DOMAIN })
  assertPasses(site)
})

test('finds a route without its page', () => {
  const site = builtProject()
  site.remove('dist/docs/build')
  assertFails(site, /docs\/build\/index\.html is missing: the route \/docs\/build\/ has no page/)
})

test('finds a missing 404.html and a missing sitemap', () => {
  const site = builtProject()
  site.remove('dist/404.html')
  site.remove('dist/sitemap.xml')
  const result = assertFails(site, /404\.html is missing/)
  assert.match(result.stderr, /sitemap\.xml is missing/)
})

test('finds a sitemap that does not list exactly the routes', () => {
  const site = builtProject()
  site.write('docs/security.md', '# Security\n')
  site.write('dist/docs/security/index.html', site.read('dist/index.html'))
  assertFails(site, /sitemap\.xml: does not list https:\/\/example\.org\/docs\/security\//)

  site.remove('docs/security.md')
  site.remove('docs/build.md')
  assertFails(site, /sitemap\.xml: lists https:\/\/example\.org\/docs\/build\/, which is not a route of this build/)
})

test('finds a sitemap built for another address', () => {
  const site = builtProject()
  assertFails(site, /does not list https:\/\/karna-fixture\.github\.io\/website\/docs\//, {
    env: { BASE_PATH: PROJECT_PAGE.base, SITE_URL: PROJECT_PAGE.siteUrl },
  })
})

test('finds a broken link in a page', () => {
  const site = builtProject()
  writeEveryPage(site, shellHtml({ body: '<div id="root"><a href="/docs/install/">Install</a></div>' }))
  assertFails(site, /index\.html.*: <a href> "\/docs\/install\/" does not resolve to a file in the build output/)
})

test('finds a missing asset named by a page', () => {
  const site = builtProject()
  site.remove('dist/assets/app.css')
  site.remove('dist/favicon-32.png')
  const result = assertFails(site, /<link href> "\/assets\/app\.css" does not resolve to a file in the build output/)
  assert.match(result.stderr, /<link href> "\/favicon-32\.png" does not resolve/)
})

test('finds a missing image in a srcset', () => {
  const site = builtProject()
  writeEveryPage(
    site,
    shellHtml({ body: '<div id="root"></div><img src="/og-image.png" srcset="/og-image.png 1x, /og-image@2x.png 2x" alt="" />' }),
  )
  assertFails(site, /<img srcset> "\/og-image@2x\.png" does not resolve/)
})

test('finds a missing file named by a style sheet', () => {
  const site = builtProject()
  site.remove('dist/assets/plex.woff2')
  assertFails(site, /assets\/app\.css: url\(\) "\.\/plex\.woff2" does not resolve to a file in the build output/)
})

test('finds a missing icon named by the manifest', () => {
  const site = builtProject()
  site.remove('dist/icon-512.png')
  assertFails(site, /site\.webmanifest: icon "icon-512\.png" does not resolve to a file in the build output/)
})

test('finds a path in the JavaScript that leads nowhere', () => {
  const site = builtProject()
  site.write('dist/assets/chunk.js', 'export const links=["/docs/build/","/docs/install/","/screens/home.png"];import("./gone.js")')
  const result = assertFails(site, /assets\/chunk\.js: the string "\/docs\/install\/" looks like a path of the site/)
  assert.match(result.stderr, /the string "\/screens\/home\.png" looks like a path of the site/)
  assert.match(result.stderr, /the string "\.\/gone\.js" looks like a path of the site/)
  assert.doesNotMatch(result.stderr, /"\/docs\/build\/"/)
})

test('does not take a path of the device for a path of the site', () => {
  const site = builtProject()
  site.write('dist/assets/chunk.js', 'export const places=["/usr/lib/karna/apps/","/run/karna/bus.sock","/"];')
  assertPasses(site)
})

test('finds a link that leaves out the base path', () => {
  const site = builtProject(PROJECT_PAGE)
  const html = shellHtml({ ...PROJECT_PAGE, head: '<link rel="preload" href="/assets/app.css" as="style" />' })
  writeEveryPage(site, html)
  assertFails(site, /<link href> "\/assets\/app\.css" does not start with the base path "\/website\/"/)
})

test('finds a link to an anchor that the page does not have', () => {
  const site = builtProject()
  const body = '<div id="root"><main><h2 id="overview">Overview</h2><a href="#overview">Overview</a> <a href="/#roadmap">Roadmap</a></main></div>'
  writeEveryPage(site, shellHtml({ body }))
  const result = assertFails(site, /<a href> "\/#roadmap" points at an anchor that index\.html does not have/)
  assert.doesNotMatch(result.stderr, /#overview/)
})

test('does not check anchors of a page that is drawn by its script', () => {
  const site = builtProject()
  // The element the application draws into is empty, so the ids are not in the HTML.
  writeEveryPage(site, shellHtml({ body: '<a href="#main">Skip to the content</a><div id="root"></div>' }))
  const result = assertPasses(site)
  assert.match(result.stdout, /anchors\s+5 not checked/)
})

test('checks anchors of a page that has no script to draw it', () => {
  const site = builtProject()
  site.write('dist/404.html', '<!doctype html><title>Not found</title><main id="main"><a href="#main">Top</a> <a href="#help">Help</a></main>')
  const result = assertFails(site, /404\.html: <a href> "#help" points at an anchor that 404\.html does not have/)
  assert.doesNotMatch(result.stderr, /#main/)
})

for (const word of ['YOUR_USERNAME', 'TODO', 'FIXME', 'Lorem ipsum', 'example.com', 'localhost', '127.0.0.1']) {
  test(`finds the forbidden word in "${word}"`, () => {
    const site = builtProject()
    site.write('dist/assets/chunk.js', `export const text=${JSON.stringify(`See ${word} for more`)};`)
    const expected = word.replace(/^YOUR_USERNAME$/, 'YOUR_').replace(/^Lorem ipsum$/, 'lorem').replaceAll('.', '\\.')
    assertFails(site, new RegExp(`Forbidden words\\n  - assets/chunk\\.js: contains "${expected}" once`))
  })
}

test('does not take an ordinary lower-case word for a forbidden one', () => {
  const site = builtProject()
  site.write('dist/assets/chunk.js', 'export const text="a todo list, and your_name";')
  assertPasses(site)
})

test('finds a third-party host in a page, a style sheet and a script', () => {
  const site = builtProject()
  const head = '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />'
  writeEveryPage(site, shellHtml({ head }))
  site.write('dist/assets/app.css', '@import url(//fonts.googleapis.com/css2?family=Inter);body{color:#fff}')
  site.write('dist/assets/chunk.js', 'export const beacon="https://stats.tracker.net/collect";')
  const result = assertFails(site, /index\.html.*: refers to the third-party host fonts\.gstatic\.com \(https:\/\/fonts\.gstatic\.com\)/)
  assert.match(result.stderr, /assets\/app\.css: refers to the third-party host fonts\.googleapis\.com/)
  assert.match(result.stderr, /assets\/chunk\.js: refers to the third-party host stats\.tracker\.net \(https:\/\/stats\.tracker\.net\/collect\)/)
})

test('allows the site itself and the identifier hosts', () => {
  const site = builtProject()
  site.write(
    'dist/assets/chunk.js',
    [
      'export const home="https://example.org/docs/";',
      'export const names=["http://www.w3.org/1999/xlink","https://schema.org","https://ogp.me/ns#","http://www.sitemaps.org/schemas/sitemap/0.9"];',
    ].join(''),
  )
  assertPasses(site)
})

test('allows an address in a style sheet comment and the page React names in its errors', () => {
  const site = builtProject()
  site.write('dist/assets/app.css', '/*! a style library | MIT License | https://tailwindcss.com */body{color:#fff}')
  site.write('dist/assets/chunk.js', 'export const explain=(code)=>"visit https://react.dev/errors/"+code;')
  assertPasses(site)

  site.write('dist/assets/chunk.js', 'export const learn="https://react.dev/learn";')
  assertFails(site, /assets\/chunk\.js: refers to the third-party host react\.dev \(https:\/\/react\.dev\/learn\)/)
})

test('allows a link that is set in the configuration, and only that address', () => {
  const community = { discord: null, matrix: 'https://matrix.to/#/#karna-os:matrix.org', forum: null, meetings: null }
  const site = builtProject({ config: { community } })
  site.write('dist/assets/chunk.js', 'export const matrix="https://matrix.to/#/#karna-os:matrix.org";')
  assertPasses(site)

  site.write('dist/assets/chunk.js', 'export const matrix="https://matrix.to/#/#another-room:matrix.org";')
  assertFails(site, /assets\/chunk\.js: refers to the third-party host matrix\.to/)
})

test('allows every address under the configured organisation', () => {
  const site = builtProject({ config: { github: GITHUB_WITH_ORGANIZATION } })
  site.write(
    'dist/assets/chunk.js',
    [
      `export const organization="${ORGANIZATION_URL}";`,
      `export const clone="git clone --recurse-submodules ${REPOSITORY}";`,
      `export const git="${REPOSITORY}.git";`,
      `export const issues="${ORGANIZATION_URL}/core/issues/new";`,
      `export const guide="${ORGANIZATION_URL.replace('karna-fixture', 'Karna-Fixture')}/karna/blob/main/CONTRIBUTING.md";`,
      `export const apps="${ORGANIZATION_URL}/apps";`,
      `export const website="${ORGANIZATION_URL}/website";`,
      `export const profile="${ORGANIZATION_URL}/.github";`,
      `export const policy="${ORGANIZATION_URL}/.github/blob/main/SECURITY.md";`,
    ].join(''),
  )
  assertPasses(site)
})

test('finds a GitHub address outside the configured organisation', () => {
  const site = builtProject({ config: { github: GITHUB_WITH_ORGANIZATION } })
  site.write(
    'dist/assets/chunk.js',
    [
      'export const other="https://github.com/another-owner/karna";',
      // A name that only begins with the organisation's is another owner.
      `export const alike="${ORGANIZATION_URL}-extras/karna";`,
      'export const root="https://github.com/";',
      `export const plain="${REPOSITORY.replace('https:', 'http:')}";`,
    ].join(''),
  )
  const result = assertFails(
    site,
    /assets\/chunk\.js: links to https:\/\/github\.com\/another-owner\/karna, which is on github\.com but not under the configured organisation \(https:\/\/github\.com\/karna-fixture\/\)/,
  )
  assert.match(result.stderr, /links to https:\/\/github\.com\/karna-fixture-extras\/karna, which is on github\.com but not under/)
  assert.match(result.stderr, /links to https:\/\/github\.com\/, which is on github\.com but not under/)
  assert.match(result.stderr, /links to http:\/\/github\.com\/karna-fixture\/karna, which is on github\.com but not under/)
})

test('finds any GitHub address while no organisation is configured', () => {
  const site = builtProject()
  site.write('dist/assets/chunk.js', `export const repository="${REPOSITORY}";`)
  assertFails(
    site,
    /assets\/chunk\.js: links to https:\/\/github\.com\/karna-fixture\/karna, but no github\.com address may be shipped while "github\.organization" in site\.config\.json is null/,
  )

  const html = shellHtml({ body: '<div id="root"></div><a href="https://github.com/">GitHub</a>' })
  site.write('dist/assets/chunk.js', 'export default 1;')
  writeEveryPage(site, html)
  assertFails(site, /index\.html.*: links to https:\/\/github\.com\/, but no github\.com address may be shipped/)
})

test('holds a link set in the configuration to the organisation rule when it is on GitHub', () => {
  const inside = `${ORGANIZATION_URL}/karna/blob/main/CONTRIBUTING.md`
  const outside = 'https://github.com/orgs/another-owner/discussions'
  const documents = { contributing: inside, codeOfConduct: null, securityPolicy: null, goodFirstIssues: null, discussions: outside }
  const site = builtProject({ config: { github: GITHUB_WITH_ORGANIZATION, documents } })
  site.write('dist/assets/chunk.js', `export const guide="${inside}";`)
  assertPasses(site)

  site.write('dist/assets/chunk.js', `export const discussions="${outside}";`)
  assertFails(site, /links to https:\/\/github\.com\/orgs\/another-owner\/discussions, which is on github\.com but not under the configured organisation/)
})

test('finds a CNAME left behind while the custom domain is not active', () => {
  const site = builtProject()
  site.write('dist/CNAME', 'example.org\n')
  assertFails(site, /CNAME: is present although the custom domain is not active/)
})

test('finds a missing or wrong CNAME while the custom domain is active', () => {
  const site = builtProject({ config: ACTIVE_DOMAIN })
  site.remove('dist/CNAME')
  assertFails(site, /CNAME is missing although the custom domain example\.org is active/)

  site.write('dist/CNAME', 'www.example.org\n')
  assertFails(site, /CNAME: must contain exactly "example\.org"; it contains "www\.example\.org"/)
})

test('finds a robots.txt that the post-build step has not completed', () => {
  const site = builtProject()
  site.write('dist/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: __SITEMAP_URL__\n')
  const result = assertFails(site, /robots\.txt: still carries the marker __SITEMAP_URL__/)
  assert.match(result.stderr, /must have the one line "Sitemap: https:\/\/example\.org\/sitemap\.xml"/)
})

const METADATA = [
  ['the title', /\s*<title>KARNA OS<\/title>/, /has no <title>/],
  ['the description', /\s*<meta name="description"[^>]*>/, /has no <meta name="description">/],
  ['the canonical link', /\s*<link rel="canonical"[^>]*>/, /has no <link rel="canonical">/],
  ['an Open Graph tag', /\s*<meta property="og:image"[^>]*>/, /has no "og:image" tag/],
  ['a Twitter tag', /\s*<meta name="twitter:card"[^>]*>/, /has no "twitter:card" tag/],
  ['the manifest link', /\s*<link rel="manifest"[^>]*>/, /has no <link rel="manifest">/],
  ['the icon links', /\s*<link rel="icon"[^>]*>/g, /has no <link rel="icon">/],
]
for (const [name, tag, message] of METADATA) {
  test(`finds a page without ${name}`, () => {
    const site = builtProject()
    const html = shellHtml()
    assert.match(html, tag)
    writeEveryPage(site, html.replace(tag, ''))
    assertFails(site, new RegExp(`Metadata\\n  - index\\.html.*: ${message.source}`))
  })
}

test('finds metadata that points at a missing file or at another address', () => {
  const site = builtProject()
  site.remove('dist/og-image.png')
  assertFails(site, /og:image "https:\/\/example\.org\/og-image\.png" does not resolve to a file in the build output/)

  const html = shellHtml()
    .replace('<link rel="canonical" href="https://example.org/" />', '<link rel="canonical" href="https://example.org/home/" />')
    .replace('<meta name="twitter:image" content="https://example.org/og-image.png" />', '<meta name="twitter:image" content="/og-image.png" />')
  writeEveryPage(site, html)
  const result = assertFails(site, /canonical link "https:\/\/example\.org\/home\/" is not the address of a page of this build/)
  assert.match(result.stderr, /twitter:image "\/og-image\.png" must be a full address beginning with https:\/\/example\.org\//)
})

// Text that compresses badly, so that it stays large when gzipped.
function incompressible(length) {
  let state = 12345
  let digits = ''
  while (digits.length < length) {
    state = (state * 1103515245 + 12345) % 2147483648
    digits += state.toString(16)
  }
  return digits
}

test('warns, without failing, when the JavaScript a page runs at once is above its budget', () => {
  const site = builtProject()
  site.write('dist/assets/app.js', `${site.read('dist/assets/app.js')}export const data="${incompressible(600_000)}";`)
  const result = assertPasses(site)
  assert.match(result.stdout, /warning: The JavaScript a page runs at once is \d+\.\d kB gzipped, above the budget of 120\.0 kB\. The largest file is assets\/app\.js/)
  assert.doesNotMatch(result.stdout, /a script loaded later/)
})

test('counts a script imported by a statement as run at once', () => {
  const site = builtProject()
  site.write('dist/assets/app.js', `import{shared}from"./shared.js";${site.read('dist/assets/app.js')}`)
  site.write('dist/assets/shared.js', `export const shared="${incompressible(600_000)}";`)
  const result = assertPasses(site)
  assert.match(result.stdout, /at once\s+\d+\.\d kB gzipped in 2 files/)
  assert.match(result.stdout, /warning: The JavaScript a page runs at once is .* The largest file is assets\/shared\.js/)
})

test('keeps a large script loaded later out of the first budget, with a budget of its own', () => {
  const site = builtProject()
  site.write('dist/assets/chunk.js', `export default "${incompressible(300_000)}";`)
  let result = assertPasses(site)
  assert.doesNotMatch(result.stdout, /warning: The JavaScript a page runs at once/)
  assert.doesNotMatch(result.stdout, /a script loaded later/)
  assert.match(result.stdout, /later\s+\d+\.\d kB gzipped in 1 file; the largest is assets\/chunk\.js/)

  site.write('dist/assets/chunk.js', `export default "${incompressible(600_000)}";`)
  result = assertPasses(site)
  assert.match(result.stdout, /warning: assets\/chunk\.js, a script loaded later, is \d+\.\d kB gzipped, above the budget of 200\.0 kB for one such script/)
  assert.doesNotMatch(result.stdout, /warning: The JavaScript a page runs at once/)
})

test('lists every problem in one run', () => {
  const site = builtProject()
  site.remove('dist/docs/build')
  site.remove('dist/assets/app.css')
  site.write('dist/CNAME', 'example.org\n')
  site.write('dist/assets/chunk.js', 'export const note="FIXME https://cdn.jsdelivr.net/npm/x";')
  const result = assertFails(site, /verify: 6 problems found/)
  for (const heading of ['Pages', 'CNAME', 'Links and assets', 'Forbidden words', 'Third-party hosts']) {
    assert.match(result.stderr, new RegExp(`^${heading}$`, 'm'))
  }
})

test('fails with a clear message when there is no build to check', () => {
  const site = builtProject()
  site.remove('dist')
  const result = site.verify()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /^verify: .*index\.html is missing\. Run the build first\./)
})
