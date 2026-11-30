import { ArrowRight } from 'lucide-react'
import { details } from 'virtual:docs/details'
import { DocCategories } from '../components/DocCategories'
import { StatusChip } from '../components/StatusChip'
import { DOCS_META } from '../data/meta'
import { STATUS, STATUS_NOTE, STATUS_ORDER } from '../data/status'
import { useHead } from '../head'
import { Link } from '../router'
import { DOC_PAGES, docPath } from '../routes'

/** The documentation hub: the five categories, then every page that exists. */
export function DocsIndex() {
  useHead(DOCS_META, '/docs/')
  return (
    <div className="wrap py-8 md:py-12">
      <div className="glass px-5 py-10 sm:px-8 md:px-12 md:py-16">
      <p className="label">
        <b>Docs</b> — KARNA OS
      </p>
      <h1 className="mt-5 text-[2.3rem] md:text-[3.2rem]">Documentation</h1>
      <p className="lead mt-6 max-w-[62ch]">
        How KARNA OS is built, how to build and run it, and how far along each part is. The pages describe the system
        as it stands in the emulator.
      </p>

      <ul aria-label="What the status words mean" className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-[0.86rem] text-ink-2">
        {STATUS_ORDER.map((status) => (
          <li key={status} className="flex items-center gap-2.5">
            <StatusChip status={status} />
            {STATUS[status].meaning}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.86rem] text-ink-2">{STATUS_NOTE}</p>

      <section aria-labelledby="topics-title" className="mt-16 border-t border-line pt-12">
        <h2 id="topics-title" className="label mb-6">
          Topics
        </h2>
        <DocCategories headingLevel="h3" />
      </section>

      <section aria-labelledby="pages-title" className="mt-16 border-t border-line pt-12">
        <h2 id="pages-title" className="label mb-6">
          All pages
        </h2>
        {DOC_PAGES.length === 0 ? (
          <p className="text-ink-2">No documentation page has been written yet.</p>
        ) : (
          <ol className="border-t border-line">
            {DOC_PAGES.map((doc, index) => (
              <li key={doc.slug} className="border-b border-line">
                <Link
                  to={docPath(doc.slug)}
                  className="group grid gap-x-8 gap-y-1 py-5 md:grid-cols-[3rem_16rem_1fr_auto] md:items-baseline"
                >
                  <span aria-hidden="true" className="font-mono text-[0.7rem] text-ink-3">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[1.12rem] font-medium transition-colors group-hover:text-sun">{doc.title}</span>
                  <span className="text-[0.9rem] leading-normal text-ink-2">{details[doc.slug]?.summary}</span>
                  <ArrowRight size={16} aria-hidden="true" className="hidden text-ink-3 group-hover:text-sun md:block" />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
      </div>
    </div>
  )
}
