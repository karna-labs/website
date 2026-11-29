// The site's routes: the home page, the documentation hub, and one page for
// every Markdown file in docs/.

import { docs, type DocEntry } from 'virtual:docs/index'
import { DOC_ORDER } from './data/docs'

export type Route =
  | { kind: 'home' }
  | { kind: 'docs' }
  | { kind: 'doc'; doc: DocEntry }
  | { kind: 'not-found' }

const rank = (slug: string): number => {
  const at = DOC_ORDER.indexOf(slug)
  return at === -1 ? DOC_ORDER.length : at
}

/** Every documentation page, in reading order. */
export const DOC_PAGES: DocEntry[] = [...docs].sort(
  (a, b) => rank(a.slug) - rank(b.slug) || a.slug.localeCompare(b.slug),
)

const bySlug = new Map(DOC_PAGES.map((doc) => [doc.slug, doc]))

export function findDoc(slug: string): DocEntry | undefined {
  return bySlug.get(slug)
}

export function docPath(slug: string, anchor?: string): string {
  return `/docs/${slug}/${anchor ? `#${anchor}` : ''}`
}

/**
 * The address of a documentation topic: its page, at the named heading if
 * the page has it. `null` when the page does not exist.
 */
export function topicPath(slug: string | undefined, anchor?: string): string | null {
  if (!slug) return null
  const doc = bySlug.get(slug)
  if (!doc) return null
  const hasAnchor = anchor !== undefined && doc.anchors.includes(anchor)
  return docPath(slug, hasAnchor ? anchor : undefined)
}

export function matchRoute(path: string): Route {
  if (path === '/') return { kind: 'home' }
  if (path === '/docs/') return { kind: 'docs' }
  const match = /^\/docs\/([a-z0-9][a-z0-9-]*)\/$/.exec(path)
  const doc = match?.[1] ? bySlug.get(match[1]) : undefined
  return doc ? { kind: 'doc', doc } : { kind: 'not-found' }
}
