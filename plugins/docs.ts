// Turns the Markdown files in `docs/` into HTML while the site is built, so
// that no Markdown parser is sent to the browser.
//
// It provides four kinds of virtual module:
//   virtual:docs/index        the list of pages: slug, title, heading ids.
//                             Small, because every page of the site loads it.
//   virtual:docs/details      each page's summary and headings, for the
//                             documentation pages only
//   virtual:docs/loaders      one function per page that fetches its HTML
//
// In a build, each page's HTML is written to the output as a file of its own
// (assets/doc-<slug>-<hash>.html) and fetched when the page is opened. While
// developing, it is served as a module (virtual:docs/page/<slug>) instead.
//
// A page names a repository's address with a token such as {{repo:main}}.
// The tokens are replaced before the Markdown is parsed, from the
// organisation and the repositories in site.config.json; repo-tokens.mjs
// describes how.

import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import hljs from 'highlight.js'
import MarkdownIt from 'markdown-it'
import type { Plugin, ResolvedConfig } from 'vite'
import { shownAddresses, type GithubNames, type ShownRepositoryAddresses } from '../scripts/lib/github.mjs'
import { substituteRepositoryTokens } from './repo-tokens.mjs'

export interface DocHeading {
  id: string
  text: string
  level: 2 | 3
}

export interface DocEntry {
  slug: string
  title: string
  /** The ids of the page's headings, so that a link to one can be checked. */
  anchors: string[]
}

export interface DocDetails {
  summary: string
  headings: DocHeading[]
}

interface RenderedDoc {
  slug: string
  title: string
  summary: string
  headings: DocHeading[]
  /** The id of every heading on the page, of any level. */
  ids: string[]
  html: string
}

const INDEX_ID = 'virtual:docs/index'
const DETAILS_ID = 'virtual:docs/details'
const LOADERS_ID = 'virtual:docs/loaders'
const PAGE_PREFIX = 'virtual:docs/page/'
const RESOLVED = '\0'

// The configuration, in the project folder.
const CONFIG_FILE = 'site.config.json'

const STATUS_CLASS: Record<string, string> = {
  implemented: 'implemented',
  'in development': 'in-development',
  planned: 'planned',
  research: 'research',
}

const TERMINAL_LANGUAGES = new Set(['bash', 'sh', 'shell', 'zsh', 'console'])

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

// The same rule GitHub uses for heading anchors, so links written against
// the Markdown files keep working on the site.
function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-')
}

function listSlugs(docsDir: string): string[] {
  let names: string[]
  try {
    names = readdirSync(docsDir)
  } catch {
    return []
  }
  return names
    .filter((name) => /^[a-z0-9][a-z0-9-]*\.md$/.test(name))
    .map((name) => basename(name, '.md'))
    .sort()
}

function readTitle(source: string, slug: string): string {
  const first = source.split('\n', 1)[0] ?? ''
  const match = /^#\s+(.+?)\s*$/.exec(first)
  return match?.[1] ?? slug
}

function renderDoc(slug: string, source: string, titles: Map<string, string>, base: string): RenderedDoc {
  const title = readTitle(source, slug)
  const body = /^#\s+/.test(source) ? source.slice(source.indexOf('\n') + 1) : source

  const headings: DocHeading[] = []
  const usedIds = new Map<string, number>()
  let summary = ''

  const md = new MarkdownIt({
    html: false,
    linkify: false,
    typographer: false,
    highlight(code, language) {
      if (language && hljs.getLanguage(language)) {
        return hljs.highlight(code, { language, ignoreIllegals: true }).value
      }
      return escapeHtml(code)
    },
  })

  // Headings get an id, and the second and third levels are collected for
  // the "on this page" outline.
  md.renderer.rules.heading_open = (tokens, index, options, _env, self) => {
    const token = tokens[index]
    const inline = tokens[index + 1]
    if (token && inline) {
      const text = (inline.children ?? [])
        .filter((child) => child.type === 'text' || child.type === 'code_inline')
        .map((child) => child.content)
        .join('')
      let id = slugify(text)
      const seen = usedIds.get(id) ?? 0
      usedIds.set(id, seen + 1)
      if (seen > 0) id = `${id}-${seen}`
      token.attrSet('id', id)
      if (token.tag === 'h2' || token.tag === 'h3') {
        headings.push({ id, text, level: token.tag === 'h2' ? 2 : 3 })
      }
    }
    return self.renderToken(tokens, index, options)
  }

  // A fenced block becomes a panel with a title bar and a copy button.
  md.renderer.rules.fence = (tokens, index) => {
    const token = tokens[index]
    if (!token) return ''
    const language = token.info.trim().split(/\s+/)[0] ?? ''
    const label = TERMINAL_LANGUAGES.has(language) ? 'terminal' : language || 'text'
    const highlighted =
      language && hljs.getLanguage(language)
        ? hljs.highlight(token.content, { language, ignoreIllegals: true }).value
        : escapeHtml(token.content)
    return (
      `<figure class="code-panel">` +
      `<figcaption class="code-bar"><span>${escapeHtml(label)}</span>` +
      `<button type="button" class="code-copy" data-copy>Copy<span class="visually-hidden"> code</span></button></figcaption>` +
      `<pre tabindex="0"><code>${highlighted}</code></pre>` +
      `</figure>\n`
    )
  }

  // A wide table scrolls inside its own box instead of widening the page.
  md.renderer.rules.table_open = () => '<div class="table-wrap" tabindex="0" role="group" aria-label="Table"><table>\n'
  md.renderer.rules.table_close = () => '</table></div>\n'
  md.renderer.rules.th_open = (tokens, index, options, _env, self) => {
    tokens[index]?.attrSet('scope', 'col')
    return self.renderToken(tokens, index, options)
  }

  md.core.ruler.push('karna_inline', (state) => {
    for (const block of state.tokens) {
      if (block.type !== 'inline' || !block.children) continue
      const children = block.children

      for (let i = 0; i < children.length; i += 1) {
        const token = children[i]
        if (!token) continue

        // **Implemented**, **In development**, **Planned** and **Research**
        // become status chips.
        if (token.type === 'strong_open') {
          const text = children[i + 1]
          const close = children[i + 2]
          if (text?.type === 'text' && close?.type === 'strong_close') {
            const word = text.content.replace(/\.$/, '')
            const statusClass = STATUS_CLASS[word.toLowerCase()]
            if (statusClass) {
              const chip = new state.Token('html_inline', '', 0)
              chip.content = `<span class="chip chip-${statusClass}">${escapeHtml(word)}</span>`
              children.splice(i, 3, chip)
              continue
            }
          }
        }

        // Links to other pages are written as file names and become routes.
        if (token.type === 'link_open') {
          const href = String(token.attrGet('href') ?? '')
          const page = /^([a-z0-9][a-z0-9-]*)\.md(#.*)?$/.exec(href)
          if (page) {
            const target = page[1] ?? ''
            const targetTitle = titles.get(target)
            const text = children[i + 1]
            if (targetTitle === undefined) {
              // The page does not exist: keep the words, drop the link.
              const end = children.findIndex((child, at) => at > i && child.type === 'link_close')
              if (end > i) {
                children.splice(end, 1)
                children.splice(i, 1)
                i -= 1
              }
              continue
            }
            token.attrSet('href', `${base}docs/${target}/${page[2] ?? ''}`)
            token.attrSet('data-internal', '')
            // A link whose text is the file name reads better as the page's title.
            if (text?.type === 'text' && text.content === `${target}.md`) {
              text.content = targetTitle
            }
          } else if (/^https?:\/\//.test(href)) {
            token.attrSet('rel', 'noopener noreferrer')
          }
        }
      }
    }
  })

  // The first paragraph is the page's description.
  const tokens = md.parse(body, {})
  for (let i = 0; i < tokens.length; i += 1) {
    if (tokens[i]?.type === 'paragraph_open' && tokens[i]?.level === 0) {
      const inline = tokens[i + 1]
      summary = (inline?.children ?? [])
        .filter((child) => child.type === 'text' || child.type === 'code_inline' || child.type === 'softbreak')
        .map((child) => (child.type === 'softbreak' ? ' ' : child.content))
        .join('')
      break
    }
  }
  if (summary.length > 200) {
    const cut = summary.slice(0, 200)
    const sentenceEnd = cut.lastIndexOf('. ')
    summary = sentenceEnd > 80 ? cut.slice(0, sentenceEnd + 1) : `${cut.slice(0, cut.lastIndexOf(' '))}…`
  }

  const html = md.renderer.render(tokens, md.options, {})
  const ids = [...usedIds].flatMap(([id, count]) =>
    Array.from({ length: count }, (_, index) => (index === 0 ? id : `${id}-${index}`)),
  )
  return { slug, title, summary, headings, ids, html }
}

// Links from one page to a heading of another, where that heading does not exist.
function brokenAnchors(docs: Map<string, RenderedDoc>, base: string): string[] {
  const broken: string[] = []
  const link = new RegExp(`href="${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}docs/([a-z0-9-]+)/#([^"]+)"`, 'g')
  for (const doc of docs.values()) {
    for (const match of doc.html.matchAll(link)) {
      const [, slug = '', id = ''] = match
      if (!docs.get(slug)?.ids.includes(decodeURIComponent(id))) broken.push(`${doc.slug}.md links to ${slug}.md#${id}`)
    }
  }
  return broken
}

// The address of each of the project's repositories that the pages may show,
// from the configuration in the project folder: null for a private one.
function readRepositoryAddresses(root: string): ShownRepositoryAddresses {
  const config = JSON.parse(readFileSync(resolve(root, CONFIG_FILE), 'utf8')) as { github: GithubNames }
  return shownAddresses(config.github).repositories
}

// Reads and renders every page in the project's docs folder.
function renderDocs(root: string, base: string): Map<string, RenderedDoc> {
  const docsDir = resolve(root, 'docs')
  const addresses = readRepositoryAddresses(root)
  const slugs = listSlugs(docsDir)
  const sources = new Map(
    slugs.map((slug) => [slug, substituteRepositoryTokens(readFileSync(join(docsDir, `${slug}.md`), 'utf8'), addresses)]),
  )
  const titles = new Map(slugs.map((slug) => [slug, readTitle(sources.get(slug) ?? '', slug)]))
  return new Map(slugs.map((slug) => [slug, renderDoc(slug, sources.get(slug) ?? '', titles, base)]))
}

/** The slug, title and first paragraph of every page in the project's docs folder. */
export function listDocPages(root: string, base: string): { slug: string; title: string; summary: string }[] {
  return [...renderDocs(root, base).values()].map(({ slug, title, summary }) => ({ slug, title, summary }))
}

export function docsPlugin(): Plugin {
  let config: ResolvedConfig
  let docsDir = ''

  const renderAll = (): Map<string, RenderedDoc> => renderDocs(config.root, config.base)

  return {
    name: 'karna-docs',

    configResolved(resolved) {
      config = resolved
      docsDir = resolve(resolved.root, 'docs')
    },

    resolveId(id) {
      if (id === INDEX_ID || id === DETAILS_ID || id === LOADERS_ID || id.startsWith(PAGE_PREFIX)) return RESOLVED + id
      return null
    },

    load(id) {
      if (!id.startsWith(RESOLVED + 'virtual:docs/')) return null
      const name = id.slice(RESOLVED.length)
      const docs = renderAll()
      for (const slug of docs.keys()) this.addWatchFile(join(docsDir, `${slug}.md`))
      // The pages carry the repositories' addresses, which the configuration decides.
      this.addWatchFile(resolve(config.root, CONFIG_FILE))

      if (name === INDEX_ID) {
        const entries: DocEntry[] = [...docs.values()].map(({ slug, title, headings }) => ({
          slug,
          title,
          anchors: headings.map((heading) => heading.id),
        }))
        return `export const docs = ${JSON.stringify(entries)}`
      }

      if (name === DETAILS_ID) {
        const details: Record<string, DocDetails> = {}
        for (const { slug, summary, headings } of docs.values()) details[slug] = { summary, headings }
        return `export const details = ${JSON.stringify(details)}`
      }

      if (name === LOADERS_ID) {
        if (config.command === 'serve') {
          const lines = [...docs.keys()].map(
            (slug) =>
              `  ${JSON.stringify(slug)}: () => import(${JSON.stringify(PAGE_PREFIX + slug)}).then((module) => module.default),`,
          )
          return `export const loaders = {\n${lines.join('\n')}\n}`
        }
        for (const problem of brokenAnchors(docs, config.base)) {
          this.warn(`${problem}, a heading that page does not have`)
        }
        const lines = [...docs.values()].map(({ slug, html }) => {
          const hash = createHash('sha256').update(html).digest('hex').slice(0, 10)
          const fileName = `${config.build.assetsDir}/doc-${slug}-${hash}.html`
          this.emitFile({ type: 'asset', fileName, source: html })
          return `  ${JSON.stringify(slug)}: () => fetchPage(${JSON.stringify(config.base + fileName)}),`
        })
        return (
          `const fetchPage = (url) => fetch(url).then((response) => {\n` +
          `  if (!response.ok) throw new Error('The page could not be fetched')\n` +
          `  return response.text()\n` +
          `})\n` +
          `export const loaders = {\n${lines.join('\n')}\n}`
        )
      }

      const doc = docs.get(name.slice(PAGE_PREFIX.length))
      return `export default ${JSON.stringify(doc?.html ?? '')}`
    },

    // While developing, a change to any file in docs/ reloads the page.
    configureServer(server) {
      server.watcher.add(docsDir)
      const refresh = (file: string) => {
        if (!file.startsWith(docsDir) || !file.endsWith('.md')) return
        for (const module of server.moduleGraph.idToModuleMap.values()) {
          if (module.id?.startsWith(RESOLVED + 'virtual:docs/')) server.moduleGraph.invalidateModule(module)
        }
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('change', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}
