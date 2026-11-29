import { ArrowUpRight } from 'lucide-react'
import { ConfiguredButton, DocButton, SourceButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { KARNA_LINKS, ORGANIZATION_URL, REPOSITORY_URLS, SOURCE_PUBLIC } from '../data/config'
import { BUILT_IN_PUBLIC } from '../data/content'
import { ECOSYSTEM, ECOSYSTEM_INTRO, type EcosystemEntry } from '../data/ecosystem'

// One repository of the project. Its name is a link once the repository has
// an address; a repository that does not exist yet carries a "Planned" chip.
function Repository({ entry }: { entry: EcosystemEntry }) {
  const url = entry.key === undefined ? null : REPOSITORY_URLS[entry.key]
  const exists = entry.key !== undefined
  return (
    <li className="flex flex-col px-5 py-5 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {url === null ? (
          <span className={`font-mono text-[0.95rem] font-medium ${exists ? 'text-ink' : 'text-ink-2'}`}>{entry.name}</span>
        ) : (
          <a href={url} rel="noopener noreferrer" className="text-link inline-flex items-center gap-1 font-mono text-[0.95rem] font-medium">
            {entry.name}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        )}
        {exists ? <span className="label text-[0.62rem]!">{entry.role}</span> : <StatusChip status="planned" />}
      </div>
      <p className="mt-3 text-[0.88rem] leading-normal text-ink-2">{entry.text}</p>
      {entry.stack !== undefined && <p className="mt-auto pt-4 font-mono text-[0.68rem] text-ink-3">{entry.stack}</p>}
    </li>
  )
}

export function BuiltInPublic() {
  // The first button of the row is the one that leads somewhere: GitHub once
  // the repositories have an address, the roadmap until then.
  const hasSource = KARNA_LINKS.repository !== null
  return (
    <Section id="source" number="11" label="GitHub" title={BUILT_IN_PUBLIC.headline} lead={BUILT_IN_PUBLIC.text}>
      <Reveal>
        {!SOURCE_PUBLIC && (
          <p className="max-w-[68ch] rounded-[0.55rem] border border-line-strong bg-surface px-5 py-4 text-[0.95rem]">
            {ORGANIZATION_URL === null ? BUILT_IN_PUBLIC.noAddressYet : BUILT_IN_PUBLIC.notYetPublic}
          </p>
        )}
      </Reveal>

      <Reveal className="mt-12">
        <h3 className="label">The ecosystem</h3>
        <p className="mt-4 max-w-[68ch] text-[0.98rem] text-ink-2">{ECOSYSTEM_INTRO}</p>
        <ul className="cell-grid mt-6 rounded-[0.65rem] border border-line sm:grid-cols-2 lg:grid-cols-3">
          {ECOSYSTEM.map((entry) => (
            <Repository key={entry.name} entry={entry} />
          ))}
        </ul>
        {ORGANIZATION_URL !== null && (
          <p className="mt-5 font-mono text-[0.8rem] text-ink-2">
            <span className="sr-only">The organisation&rsquo;s address: </span>
            {ORGANIZATION_URL.replace('https://', '')}
          </p>
        )}
      </Reveal>

      <Reveal className="mt-10 flex flex-wrap gap-3">
        {hasSource && (
          <SourceButton url={KARNA_LINKS.repository} variant="primary">
            {SOURCE_PUBLIC ? 'View on GitHub' : 'GitHub Repository'}
          </SourceButton>
        )}
        <DocButton slug="roadmap" fallback="/#roadmap" variant={hasSource ? 'secondary' : 'primary'}>
          Roadmap
        </DocButton>
        <DocButton slug="contributing" fallback="/#contribute">
          Contributing
        </DocButton>
        <DocButton slug="security" fallback="/#security">
          Security
        </DocButton>
        {!hasSource && <SourceButton url={null}>GitHub Repository</SourceButton>}
        <ConfiguredButton url={KARNA_LINKS.issues}>Issues</ConfiguredButton>
        <ConfiguredButton url={KARNA_LINKS.discussions}>Discussions</ConfiguredButton>
      </Reveal>
    </Section>
  )
}
