import { ArrowUpRight } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { KARNA_LINKS } from '../data/config'
import { COMMUNITY } from '../data/content'

// The channels the project intends to have. Each takes its address from the
// configuration and is a link only once that address is set.
const CHANNELS: { name: string; url: string | null }[] = [
  { name: 'GitHub Discussions', url: KARNA_LINKS.discussions },
  { name: 'GitHub Issues', url: KARNA_LINKS.issues },
  { name: 'Discord', url: KARNA_LINKS.discord },
  { name: 'Matrix', url: KARNA_LINKS.matrix },
  { name: 'Forum', url: KARNA_LINKS.forum },
  { name: 'Developer meetings', url: KARNA_LINKS.meetings },
]

export function Community() {
  const anyOpen = CHANNELS.some((channel) => channel.url !== null)
  return (
    <Section
      id="community"
      number="13"
      label="Community"
      title={COMMUNITY.headline}
      lead={anyOpen ? 'The channels that are open are links. The others are planned.' : COMMUNITY.text}
    >
      <Reveal>
        <ul className="cell-grid rounded-[0.65rem] border border-line sm:grid-cols-2 lg:grid-cols-3">
          {CHANNELS.map((channel) => (
            <li key={channel.name}>
              {channel.url ? (
                <a
                  href={channel.url}
                  rel="noopener noreferrer"
                  className="flex min-h-16 items-center justify-between gap-3 px-6 py-4 transition-colors hover:text-sun"
                >
                  {channel.name}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ) : (
                <span className="flex min-h-16 items-center justify-between gap-3 px-6 py-4 text-ink-2">
                  {channel.name}
                  <StatusChip status="planned" />
                </span>
              )}
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  )
}
