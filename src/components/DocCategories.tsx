import { ArrowRight } from 'lucide-react'
import { DOC_CATEGORIES } from '../data/docs'
import { Link } from '../router'
import { topicPath } from '../routes'
import { StatusChip } from './StatusChip'

/**
 * The five categories of the documentation, each a card of topics. A topic
 * is a link when its page exists and plain text with a chip when it does not.
 */
export function DocCategories({ headingLevel: Heading }: { headingLevel: 'h2' | 'h3' }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {DOC_CATEGORIES.map((category) => (
        <li key={category.id} className="card flex flex-col p-6">
          <Heading className="text-[1.15rem] font-medium">{category.name}</Heading>
          <p className="mt-2 text-[0.88rem] leading-normal text-ink-2">{category.text}</p>
          <ul className="mt-5 border-t border-line">
            {category.topics.map((topic) => {
              const to = topicPath(topic.slug, topic.anchor)
              return (
                <li key={topic.name} className="border-b border-line">
                  {to ? (
                    <Link
                      to={to}
                      className="group flex min-h-11 items-center justify-between gap-3 py-2 text-[0.94rem] text-ink transition-colors hover:text-sun"
                    >
                      {topic.name}
                      <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-ink-3 group-hover:text-sun" />
                    </Link>
                  ) : (
                    <span className="flex min-h-11 items-center justify-between gap-3 py-2 text-[0.94rem] text-ink-2">
                      {topic.name}
                      <StatusChip status="planned" />
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ul>
  )
}
