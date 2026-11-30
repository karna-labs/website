// Builds a small project in a temporary folder for the tests: a
// configuration, a `docs` folder and a `dist` shaped like the real build
// output, then runs the scripts against it as separate processes.

import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SCRIPTS = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = resolve(SCRIPTS, '..', 'public')

// A made-up organisation for the tests that need one, and what follows from
// it: the address of its main repository, and the address and base path of
// the website as a project page.
export const ORGANIZATION = 'karna-fixture'
export const ORGANIZATION_URL = `https://github.com/${ORGANIZATION}`
export const REPOSITORY = `${ORGANIZATION_URL}/karna`
export const PROJECT_PAGE = { base: '/website/', siteUrl: `https://${ORGANIZATION}.github.io/website` }

const REPOSITORIES = { main: 'karna', core: 'core', apps: 'apps', website: 'website' }

// The "github" part of a configuration that names the organisation, with
// every repository private.
export const GITHUB_WITH_ORGANIZATION = {
  organization: ORGANIZATION,
  repositories: REPOSITORIES,
  publicRepositories: [],
  sourcePublic: false,
}

// The values that make a custom domain active, with an example domain.
export const ACTIVE_DOMAIN = { customDomain: 'example.org', customDomainActive: true }

// As the site is configured before the organisation is decided: none named,
// so no GitHub address anywhere, and no custom domain.
export const DEFAULT_CONFIG = {
  name: 'KARNA OS',
  fullName: 'Knowledgeable AI for Responsive Needs & Assistance',
  website: 'https://example.org',
  customDomain: null,
  customDomainActive: false,
  github: { organization: null, repositories: REPOSITORIES, publicRepositories: [], sourcePublic: false },
  documents: { contributing: null, codeOfConduct: null, securityPolicy: null, goodFirstIssues: null, discussions: null },
  community: { discord: null, matrix: null, forum: null, meetings: null },
  project: { status: 'Early Development', license: 'TBD', version: '0.1.0' },
}

// The page the build produces: the application's shell with its metadata.
// `base` and `siteUrl` are what BASE_PATH and SITE_URL were for the build.
export function shellHtml({ base = '/', siteUrl = 'https://example.org', head = '', body = '<div id="root"></div>' } = {}) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>KARNA OS</title>
    <meta name="description" content="An operating system built in public." />
    <link rel="canonical" href="${siteUrl}/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="KARNA OS" />
    <meta property="og:description" content="An operating system built in public." />
    <meta property="og:url" content="${siteUrl}/" />
    <meta property="og:image" content="${siteUrl}/og-image.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="KARNA OS" />
    <meta name="twitter:description" content="An operating system built in public." />
    <meta name="twitter:image" content="${siteUrl}/og-image.png" />
    <link rel="icon" href="${base}favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="${base}favicon-32.png" type="image/png" sizes="32x32" />
    <link rel="apple-touch-icon" href="${base}apple-touch-icon.png" />
    <link rel="manifest" href="${base}site.webmanifest" />
    <link rel="stylesheet" href="${base}assets/app.css" />
    <script type="module" src="${base}assets/app.js"></script>
    ${head}
  </head>
  <body>
    ${body}
    <noscript><p>This website needs JavaScript to show its pages.</p></noscript>
  </body>
</html>
`
}

// Creates the project. Options:
//   docs      names of the files to put in `docs/` (default: two pages)
//   config    values that replace those of the default configuration
//   base      the base path the fake build was made for
//   siteUrl   the address the fake build was made for
//   head, body   extra markup for index.html
// The returned object has the paths, and helpers to change files and to run
// the scripts with the same BASE_PATH and SITE_URL.
export function makeProject(options = {}) {
  const { docs = ['build.md', 'getting-started.md'], config = {}, base = '/', siteUrl = 'https://example.org' } = options
  const root = mkdtempSync(join(tmpdir(), 'karna-site-'))
  const dist = join(root, 'dist')

  const write = (file, content) => {
    const target = join(root, ...file.split('/'))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, content)
  }
  const read = (file) => readFileSync(join(root, ...file.split('/')), 'utf8')
  const remove = (file) => rmSync(join(root, ...file.split('/')), { recursive: true, force: true })

  write('site.config.json', JSON.stringify({ ...DEFAULT_CONFIG, ...config }, null, 2))
  mkdirSync(join(root, 'docs'), { recursive: true })
  for (const name of docs) write(`docs/${name}`, `# ${name}\n\nA page.\n`)

  write('dist/index.html', shellHtml({ base, siteUrl, head: options.head, body: options.body }))
  write(
    'dist/assets/app.js',
    [
      'const routes=["/docs/","/docs/build/"];',
      `const image="${base}og-image.png";`,
      'const svg="http://www.w3.org/2000/svg";',
      'const page=()=>import("./chunk.js");',
      'export{routes,image,svg,page};',
    ].join(''),
  )
  write('dist/assets/chunk.js', `export default '<a href="${base}docs/getting-started/#first-steps">Start</a>';`)
  write(
    'dist/assets/app.css',
    `body{background:#001219 url(${base}assets/grid.svg)}@font-face{font-family:Plex;src:url(./plex.woff2)}`,
  )
  write('dist/assets/grid.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path d="M0 0h8v8"/></svg>')
  write('dist/assets/plex.woff2', Buffer.from([0x77, 0x4f, 0x46, 0x32, 0, 1, 0, 0]))
  write('dist/favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3"/></svg>')
  for (const image of ['favicon-32.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og-image.png']) {
    write(`dist/${image}`, Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))
  }
  // The two committed public files are the real ones, as Vite copies them.
  copyFileSync(join(PUBLIC, 'robots.txt'), join(dist, 'robots.txt'))
  copyFileSync(join(PUBLIC, 'site.webmanifest'), join(dist, 'site.webmanifest'))

  const run = (script, { env = {}, args = ['--root', root] } = {}) => {
    const result = spawnSync(process.execPath, [join(SCRIPTS, script), ...args], {
      encoding: 'utf8',
      env: { PATH: process.env.PATH, BASE_PATH: base, SITE_URL: siteUrl, ...env },
    })
    return { status: result.status, stdout: result.stdout, stderr: result.stderr, output: result.stdout + result.stderr }
  }

  return {
    root,
    dist,
    write,
    read,
    remove,
    postbuild: (runOptions) => run('postbuild.mjs', runOptions),
    verify: (runOptions) => run('verify.mjs', runOptions),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  }
}
