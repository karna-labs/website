// Fetches the text of documentation pages. Each page is a file of its own,
// made from Markdown while the site is built, and is fetched once.

import { loaders } from 'virtual:docs/loaders'

const pending = new Map<string, Promise<string>>()
const loaded = new Map<string, string>()

/** The page's HTML if it has been fetched already. */
export function peekDoc(slug: string): string | undefined {
  return loaded.get(slug)
}

/** Fetches the page's HTML. A failed fetch is tried again the next time. */
export function loadDoc(slug: string): Promise<string> {
  const existing = pending.get(slug)
  if (existing) return existing
  const load = loaders[slug]
  if (!load) return Promise.reject(new Error(`No documentation page named ${slug}`))
  const promise = load().then(
    (html) => {
      loaded.set(slug, html)
      return html
    },
    (error: unknown) => {
      pending.delete(slug)
      throw error
    },
  )
  pending.set(slug, promise)
  return promise
}
