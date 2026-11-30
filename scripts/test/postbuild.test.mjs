// Tests of scripts/postbuild.mjs, run against small projects in a temporary
// folder.

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, test } from 'node:test'
import { ACTIVE_DOMAIN, GITHUB_WITH_ORGANIZATION, PROJECT_PAGE, makeProject } from './helpers.mjs'

const projects = []
function project(options) {
  const made = makeProject(options)
  projects.push(made)
  return made
}
afterEach(() => {
  while (projects.length > 0) projects.pop().cleanup()
})

function sitemapAddresses(site) {
  return [...site.read('dist/sitemap.xml').matchAll(/<loc>([^<]*)<\/loc>/g)].map((match) => match[1])
}

test('writes a copy of the application for every route and as 404.html', () => {
  const site = project()
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)

  const shell = site.read('dist/index.html')
  for (const page of ['docs/index.html', 'docs/build/index.html', 'docs/getting-started/index.html', '404.html']) {
    assert.equal(site.read(`dist/${page}`), shell, page)
  }
  assert.match(result.stdout, /routes\s+4 \(2 documentation pages\)/)
  assert.match(result.stdout, /pages\s+3 written, 0 already present/)
})

test('works the routes out from the docs folder and skips files that are not pages', () => {
  const site = project({ docs: ['ai.md', 'README.md', 'notes.txt', 'run-qemu.md'] })
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)

  assert.ok(existsSync(join(site.dist, 'docs', 'ai', 'index.html')))
  assert.ok(existsSync(join(site.dist, 'docs', 'run-qemu', 'index.html')))
  assert.ok(!existsSync(join(site.dist, 'docs', 'README')))
  assert.ok(!existsSync(join(site.dist, 'docs', 'notes')))
  assert.match(result.stdout, /note: docs\/README\.md gets no page/)
  assert.deepEqual(sitemapAddresses(site), [
    'https://example.org/',
    'https://example.org/docs/',
    'https://example.org/docs/ai/',
    'https://example.org/docs/run-qemu/',
  ])
})

test('still writes the documentation index when there is no docs folder', () => {
  const site = project({ docs: [] })
  site.remove('docs')
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.ok(existsSync(join(site.dist, 'docs', 'index.html')))
  assert.deepEqual(sitemapAddresses(site), ['https://example.org/', 'https://example.org/docs/'])
})

test('leaves a page that is already there alone', () => {
  const site = project()
  site.write('dist/docs/build/index.html', '<!doctype html><title>Rendered ahead of time</title>')
  site.write('dist/404.html', '<!doctype html><title>Not found</title>')
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)

  assert.equal(site.read('dist/docs/build/index.html'), '<!doctype html><title>Rendered ahead of time</title>')
  assert.equal(site.read('dist/404.html'), '<!doctype html><title>Not found</title>')
  assert.equal(site.read('dist/docs/getting-started/index.html'), site.read('dist/index.html'))
  assert.match(result.stdout, /pages\s+2 written, 1 already present/)
  assert.match(result.stdout, /404\.html\s+already present/)
})

test('writes the sitemap for a site at the root of its domain', () => {
  const site = project()
  assert.equal(site.postbuild().status, 0)
  const xml = site.read('dist/sitemap.xml')
  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.deepEqual(sitemapAddresses(site), [
    'https://example.org/',
    'https://example.org/docs/',
    'https://example.org/docs/build/',
    'https://example.org/docs/getting-started/',
  ])
})

test('writes the sitemap for a project page under a base path', () => {
  const site = project(PROJECT_PAGE)
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.deepEqual(sitemapAddresses(site), [
    'https://karna-fixture.github.io/website/',
    'https://karna-fixture.github.io/website/docs/',
    'https://karna-fixture.github.io/website/docs/build/',
    'https://karna-fixture.github.io/website/docs/getting-started/',
  ])
  assert.match(site.read('dist/robots.txt'), /^Sitemap: https:\/\/karna-fixture\.github\.io\/website\/sitemap\.xml$/m)
  assert.doesNotMatch(result.stdout, /note:/)
})

test('uses the configured website when SITE_URL is not set, and accepts a trailing slash', () => {
  const site = project({ config: { website: 'https://example.org/' } })
  assert.equal(site.postbuild({ env: { SITE_URL: '' } }).status, 0)
  assert.equal(sitemapAddresses(site)[1], 'https://example.org/docs/')
})

test('says so when the address and the base path do not agree', () => {
  const site = project({ base: '/website/', siteUrl: 'https://example.org' })
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.match(result.stdout, /note: SITE_URL \(https:\/\/example\.org\) has the path "\/" but BASE_PATH is "\/website\/"/)
})

test('writes no CNAME while the custom domain is not active', () => {
  const site = project()
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.ok(!existsSync(join(site.dist, 'CNAME')))
  assert.match(result.stdout, /CNAME\s+not written/)
})

test('removes a CNAME left in the build output while the custom domain is not active', () => {
  const site = project()
  site.write('dist/CNAME', 'example.org\n')
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.ok(!existsSync(join(site.dist, 'CNAME')))
  assert.match(result.stdout, /CNAME\s+removed/)
})

test('writes the CNAME when the custom domain is active', () => {
  const site = project({ config: ACTIVE_DOMAIN })
  site.write('dist/CNAME', 'an-older-domain.org\n')
  const result = site.postbuild()
  assert.equal(result.status, 0, result.output)
  assert.equal(site.read('dist/CNAME'), 'example.org\n')
})

test('writes .nojekyll', () => {
  const site = project()
  assert.equal(site.postbuild().status, 0)
  assert.equal(readFileSync(join(site.dist, '.nojekyll'), 'utf8'), '')
})

test('puts the sitemap address on the marked line of robots.txt', () => {
  const site = project()
  assert.match(site.read('dist/robots.txt'), /^Sitemap: __SITEMAP_URL__$/m)
  assert.equal(site.postbuild().status, 0)

  const robots = site.read('dist/robots.txt')
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Allow: \/$/m)
  assert.match(robots, /^Sitemap: https:\/\/example\.org\/sitemap\.xml$/m)
  assert.doesNotMatch(robots, /__SITEMAP_URL__/)
  assert.equal(robots.match(/^Sitemap:/gm).length, 1)
})

test('gives robots.txt a sitemap line when it has none, and writes the file when it is missing', () => {
  const site = project()
  site.write('dist/robots.txt', 'User-agent: *\nAllow: /\n')
  assert.equal(site.postbuild().status, 0)
  assert.equal(site.read('dist/robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://example.org/sitemap.xml\n')

  site.remove('dist/robots.txt')
  assert.equal(site.postbuild().status, 0)
  assert.equal(site.read('dist/robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://example.org/sitemap.xml\n')
})

test('gives the same result when it is run twice', () => {
  const site = project({ config: ACTIVE_DOMAIN })
  assert.equal(site.postbuild().status, 0)
  const first = ['sitemap.xml', 'robots.txt', 'CNAME', '404.html'].map((file) => site.read(`dist/${file}`))
  assert.equal(site.postbuild().status, 0)
  const second = ['sitemap.xml', 'robots.txt', 'CNAME', '404.html'].map((file) => site.read(`dist/${file}`))
  assert.deepEqual(second, first)
})

test('takes the build output folder from --dist and from the environment', () => {
  const site = project()
  site.write('elsewhere/index.html', site.read('dist/index.html'))
  const byArgument = site.postbuild({ args: ['--root', site.root, '--dist', join(site.root, 'elsewhere')] })
  assert.equal(byArgument.status, 0, byArgument.output)
  assert.ok(existsSync(join(site.root, 'elsewhere', 'docs', 'build', 'index.html')))
  assert.ok(!existsSync(join(site.dist, 'sitemap.xml')))

  const byEnvironment = site.postbuild({ args: [], env: { KARNA_SITE_ROOT: site.root } })
  assert.equal(byEnvironment.status, 0, byEnvironment.output)
  assert.ok(existsSync(join(site.dist, 'sitemap.xml')))
})

test('fails when dist/index.html is missing', () => {
  const site = project()
  site.remove('dist/index.html')
  const result = site.postbuild()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /^postbuild: .*index\.html is missing\. Run the build/)
})

test('fails when the configuration is missing or cannot be read', () => {
  const site = project()
  site.remove('site.config.json')
  const missing = site.postbuild()
  assert.equal(missing.status, 1)
  assert.match(missing.stderr, /^postbuild: The configuration cannot be read: .*site\.config\.json/)

  site.write('site.config.json', '{ "name": ')
  const broken = site.postbuild()
  assert.equal(broken.status, 1)
  assert.match(broken.stderr, /^postbuild: The configuration is not valid JSON/)
})

test('fails when the configuration has values the build cannot use', () => {
  const site = project({ config: { customDomainActive: true, customDomain: 'https://example.org/' } })
  const result = site.postbuild()
  assert.equal(result.status, 1)
  assert.match(result.stderr, /"customDomain" must be a domain name/)
  assert.ok(!existsSync(join(site.dist, 'CNAME')))
})

test('accepts no custom domain, and refuses an active one that names no domain', () => {
  const none = project({ config: { customDomain: null, customDomainActive: false } })
  const accepted = none.postbuild()
  assert.equal(accepted.status, 0, accepted.output)
  assert.ok(!existsSync(join(none.dist, 'CNAME')))

  const activeWithout = project({ config: { customDomain: null, customDomainActive: true } })
  const refused = activeWithout.postbuild()
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /"customDomain" must be a domain name/)
  assert.ok(!existsSync(join(activeWithout.dist, 'CNAME')))
})

test('accepts a configuration with no organisation and one that names it', () => {
  const without = project()
  assert.equal(without.postbuild().status, 0)

  const withOne = project({ config: { github: GITHUB_WITH_ORGANIZATION } })
  const result = withOne.postbuild()
  assert.equal(result.status, 0, result.output)
})

test('fails when the GitHub part of the configuration cannot be used', () => {
  const repositories = GITHUB_WITH_ORGANIZATION.repositories
  const cases = [
    [{ organization: 'https://github.com/karna-fixture', repositories, sourcePublic: false }, /"github\.organization" must be null, or the name of the organisation/],
    [{ organization: '', repositories, sourcePublic: false }, /"github\.organization" must be null, or the name of the organisation/],
    [{ organization: null, repositories: { ...repositories, core: 'karna-fixture/core' }, sourcePublic: false }, /"github\.repositories\.core" must be the name of a repository by itself/],
    [{ organization: null, repositories: { main: 'karna' }, sourcePublic: false }, /"github\.repositories\.website" must be the name of a repository by itself/],
    [{ organization: null, repositories, sourcePublic: true }, /"github\.sourcePublic" cannot be true while "github\.organization" is null/],
    [{ repository: 'https://github.com/karna-fixture/karna', sourcePublic: false }, /"github\.organization" must be null, or the name of the organisation/],
  ]
  for (const [github, message] of cases) {
    const site = project({ config: { github } })
    const result = site.postbuild()
    assert.equal(result.status, 1, JSON.stringify(github))
    assert.match(result.stderr, /^postbuild: The configuration has values the build cannot use/)
    assert.match(result.stderr, message)
  }
})

test('fails on a base path or an address that is not usable', () => {
  const site = project()
  const badBase = site.postbuild({ env: { BASE_PATH: '/a b/' } })
  assert.equal(badBase.status, 1)
  assert.match(badBase.stderr, /^postbuild: BASE_PATH is "\/a b\/"/)

  const badUrl = site.postbuild({ env: { SITE_URL: 'example.org' } })
  assert.equal(badUrl.status, 1)
  assert.match(badUrl.stderr, /^postbuild: SITE_URL is "example\.org"/)
})

test('fails on an option it does not know', () => {
  const site = project()
  const result = site.postbuild({ args: ['--output', site.dist] })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Options: --root <project folder>/)
})
