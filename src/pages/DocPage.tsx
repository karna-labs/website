import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { useEffect, useState, type MouseEvent } from 'react'
import { details, type DocHeading } from 'virtual:docs/details'
import type { DocEntry } from 'virtual:docs/index'
import { loadDoc, peekDoc } from '../docContent'
import { docMeta } from '../data/meta'
import { useHead } from '../head'
import { Link, scrollToId, useRouter } from '../router'
import { DOC_PAGES, docPath } from '../routes'
import { toSitePath } from '../site'

type Content = { state: 'loading' } | { state: 'ready'; html: string } | { state: 'failed' }

function useDocContent(slug: string): Content {
  const [content, setContent] = useState<Content>(() => {
    const html = peekDoc(slug)
    return html === undefined ? { state: 'loading' } : { state: 'ready', html }
  })

  useEffect(() => {
    let current = true
    loadDoc(slug).then(
      (html) => {
        if (current) setContent({ state: 'ready', html })
      },
      () => {
        if (current) setContent({ state: 'failed' })
      },
    )
    return () => {
      current = false
    }
  }, [slug])

  return content
}

function PageList({ current, onNavigate }: { current: string; onNavigate?: () => void }) {
  return (
    <ol className="flex flex-col">
      {DOC_PAGES.map((page) => (
        <li key={page.slug}>
          <Link
            to={docPath(page.slug)}
            aria-current={page.slug === current ? 'page' : undefined}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="-ml-px flex min-h-10 items-center border-l border-line py-1.5 pl-4 text-[0.9rem] text-ink-2 transition-colors hover:text-ink aria-[current=page]:border-sun aria-[current=page]:text-ink"
          >
            {page.title}
          </Link>
        </li>
      ))}
    </ol>
  )
}

function Outline({ headings }: { headings: DocHeading[] }) {
  return (
    <ol className="flex flex-col">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a
            href={`#${heading.id}`}
            className={`flex min-h-8 items-center py-1 text-[0.82rem] leading-snug text-ink-2 transition-colors hover:text-ink ${
              heading.level === 3 ? 'pl-4' : ''
            }`}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  )
}

/** One documentation page, with the list of pages, an outline and previous and next links. */
export function DocPage({ doc }: { doc: DocEntry }) {
  const { location, navigate } = useRouter()
  const content = useDocContent(doc.slug)
  const [announcement, setAnnouncement] = useState('')
  const { summary = '', headings = [] } = details[doc.slug] ?? {}
  useHead(docMeta(doc.title, summary), docPath(doc.slug))

  const index = DOC_PAGES.findIndex((page) => page.slug === doc.slug)
  const previous = index > 0 ? DOC_PAGES[index - 1] : undefined
  const next = index >= 0 ? DOC_PAGES[index + 1] : undefined

  // The address may name a heading; go to it once the text is on the page.
  const ready = content.state === 'ready'
  const hash = location.hash
  useEffect(() => {
    if (ready && hash) scrollToId(hash, true)
  }, [ready, hash])

  // Links to other pages change the page without loading the document
  // again, and the copy buttons of code blocks copy their code.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return

    const button = event.target.closest<HTMLButtonElement>('button[data-copy]')
    if (button) {
      const code = button.closest('figure')?.querySelector('pre')?.textContent ?? ''
      void navigator.clipboard.writeText(code.replace(/\n$/, '')).then(() => {
        const label = button.firstChild
        if (label) label.textContent = 'Copied'
        button.dataset.copied = 'true'
        setAnnouncement('Copied to the clipboard')
        window.setTimeout(() => {
          if (label) label.textContent = 'Copy'
          button.dataset.copied = 'false'
          setAnnouncement('')
        }, 2000)
      })
      return
    }

    const link = event.target.closest<HTMLAnchorElement>('a[data-internal]')
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const url = new URL(link.href)
    navigate(toSitePath(url.pathname) + url.hash)
  }

  return (
    <div className="wrap grid gap-x-6 py-8 md:py-12 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_15rem]">
      <aside className="hidden lg:block">
        <nav aria-label="Documentation pages" className="glass sticky top-24 px-5 py-6">
          <Link to="/docs/" className="label mb-4 block transition-colors hover:text-ink">
            Documentation
          </Link>
          <PageList current={doc.slug} />
        </nav>
      </aside>

      <article className="paper min-w-0 px-5 py-8 sm:px-8 md:px-12 md:py-12">
        <nav aria-label="Breadcrumb" className="label">
          <Link to="/docs/" className="transition-colors hover:text-ink">
            Documentation
          </Link>
          <span aria-hidden="true" className="mx-2 text-ink-3">
            /
          </span>
          <span className="text-ink">{doc.title}</span>
        </nav>
        <h1 className="mt-5 text-[2.1rem] md:text-[2.8rem]">{doc.title}</h1>

        <details className="group card mt-8 lg:hidden">
          <summary className="flex min-h-12 items-center justify-between px-4 text-[0.92rem]">
            All documentation pages
            <ChevronDown size={18} aria-hidden="true" className="text-ink-2 transition-transform group-open:rotate-180" />
          </summary>
          <nav aria-label="Documentation pages" className="border-t border-line px-5 py-3">
            <PageList current={doc.slug} />
          </nav>
        </details>

        {headings.length > 0 && (
          <details className="group card mt-3 xl:hidden">
            <summary className="flex min-h-12 items-center justify-between px-4 text-[0.92rem]">
              On this page
              <ChevronDown size={18} aria-hidden="true" className="text-ink-2 transition-transform group-open:rotate-180" />
            </summary>
            <nav aria-label="On this page" className="border-t border-line px-4 py-3">
              <Outline headings={headings} />
            </nav>
          </details>
        )}

        {content.state === 'loading' && (
          <p role="status" className="mt-10 min-h-[60vh] text-ink-2">
            Loading the page
          </p>
        )}
        {content.state === 'failed' && (
          <p role="alert" className="mt-10 min-h-[40vh] text-ink-2">
            This page could not be loaded. Check the connection and load the page again.
          </p>
        )}
        {content.state === 'ready' && (
          // The HTML is made from the project's own Markdown files while the site is built.
          <div className="doc-prose mt-10" onClick={onClick} dangerouslySetInnerHTML={{ __html: content.html }} />
        )}
        <span role="status" className="sr-only">
          {announcement}
        </span>

        <nav aria-label="Previous and next page" className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
          {previous ? (
            <Link to={docPath(previous.slug)} className="card group p-5 transition-colors hover:border-line-control">
              <span className="label flex items-center gap-2">
                <ArrowLeft size={14} aria-hidden="true" />
                Previous
              </span>
              <span className="mt-2 block text-[1.05rem] font-medium group-hover:text-sun">{previous.title}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next && (
            <Link to={docPath(next.slug)} className="card group p-5 text-right transition-colors hover:border-line-control">
              <span className="label flex items-center justify-end gap-2">
                Next
                <ArrowRight size={14} aria-hidden="true" />
              </span>
              <span className="mt-2 block text-[1.05rem] font-medium group-hover:text-sun">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>

      {headings.length > 0 && (
        <aside className="hidden xl:block">
          <nav aria-label="On this page" className="glass sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto px-5 py-6">
            <p className="label mb-3">On this page</p>
            <Outline headings={headings} />
          </nav>
        </aside>
      )}
    </div>
  )
}
