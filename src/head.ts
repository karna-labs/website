// Keeps the document's title, description and addresses in step with the
// page that is shown. index.html carries the home page's values.

import { useEffect } from 'react'
import { publicUrl } from './site'

function setMeta(selector: string, content: string): void {
  document.head.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content)
}

export function useHead(meta: { title: string; description: string }, sitePath: string | null): void {
  const { title, description } = meta
  useEffect(() => {
    document.title = title
    setMeta('meta[name="description"]', description)
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[property="og:description"]', description)
    setMeta('meta[name="twitter:title"]', title)
    setMeta('meta[name="twitter:description"]', description)

    // A page that does not exist has no canonical address and is not indexed.
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (sitePath === null) {
      canonical?.remove()
      if (!robots) {
        robots = document.createElement('meta')
        robots.name = 'robots'
        document.head.append(robots)
      }
      robots.content = 'noindex'
    } else {
      const address = publicUrl(sitePath)
      robots?.remove()
      if (canonical) {
        canonical.href = address
      } else {
        const link = document.createElement('link')
        link.rel = 'canonical'
        link.href = address
        document.head.append(link)
      }
      setMeta('meta[property="og:url"]', address)
    }
  }, [title, description, sitePath])
}
