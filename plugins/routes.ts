// Writes one HTML file for every address of the site, so that a plain static
// host answers each address directly and each file carries its own page's
// title, description and canonical address. The files are copies of
// index.html with those tags changed; the application draws the page.
//
// 404.html is written the same way, marked as not to be indexed.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { DOCS_META, NOT_FOUND_META, docMeta } from '../src/data/meta.ts'
import { listDocPages } from './docs.ts'

interface PageHead {
  title: string
  description: string
  /** The page's full address, or null for a page that has none. */
  url: string | null
}

function escapeAttribute(text: string): string {
  return text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Replaces one tag of the home page's head. Each must be found exactly once,
// so a change to how index.html is written cannot go unnoticed.
function replaceOnce(html: string, pattern: RegExp, replacement: string): string {
  const matches = html.match(new RegExp(pattern.source, 'g'))
  if (matches?.length !== 1) throw new Error(`Expected one match for ${pattern.source} in index.html, found ${matches?.length ?? 0}`)
  return html.replace(pattern, () => replacement)
}

function withHead(shell: string, head: PageHead): string {
  const title = escapeAttribute(head.title)
  const description = escapeAttribute(head.description)
  let html = shell
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`)
  html = replaceOnce(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${description}">`)
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${title}">`)
  html = replaceOnce(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${description}">`,
  )
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${title}">`)
  html = replaceOnce(
    html,
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${description}">`,
  )
  if (head.url === null) {
    html = replaceOnce(html, /<link rel="canonical" href="[^"]*">/, '<meta name="robots" content="noindex">')
    html = replaceOnce(html, /\s*<meta property="og:url" content="[^"]*">/, '')
  } else {
    const url = escapeAttribute(head.url)
    html = replaceOnce(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`)
    html = replaceOnce(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`)
  }
  return html
}

export function routePagesPlugin(siteUrl: string): Plugin {
  let config: ResolvedConfig
  return {
    name: 'karna-route-pages',
    apply: 'build',

    configResolved(resolved) {
      config = resolved
    },

    closeBundle() {
      if (config.build.ssr) return
      const outDir = resolve(config.root, config.build.outDir)
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8')

      const pages: { file: string; head: PageHead }[] = [
        { file: 'docs/index.html', head: { ...DOCS_META, url: `${siteUrl}/docs/` } },
        { file: '404.html', head: { ...NOT_FOUND_META, url: null } },
      ]
      for (const doc of listDocPages(config.root, config.base)) {
        pages.push({
          file: `docs/${doc.slug}/index.html`,
          head: { ...docMeta(doc.title, doc.summary), url: `${siteUrl}/docs/${doc.slug}/` },
        })
      }

      for (const page of pages) {
        const file = join(outDir, page.file)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, withHead(shell, page.head))
      }
    },
  }
}
