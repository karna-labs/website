import { ArrowUpRight } from 'lucide-react'
import { ConfiguredButton, DocButton, OutButton, SourceButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { BRAND_TILES } from '../data/brand'
import { KARNA_LINKS, ORGANIZATION_URL, PROFILE_URL, REPOSITORY_URLS, SOURCE_PUBLIC } from '../data/config'
import { BUILT_IN_PUBLIC } from '../data/content'
import { ECOSYSTEM, ECOSYSTEM_INTRO, type EcosystemEntry } from '../data/ecosystem'

// The address of a repository the pages may show: a public repository's, or
// the profile repository's. `null` for a private or a planned one.
function addressOf(entry: EcosystemEntry): string | null {
  switch (entry.source.kind) {
    case 'repository':
      return REPOSITORY_URLS[entry.source.key]
    case 'profile':
      return PROFILE_URL
    case 'planned':
      return null
  }
}

// One repository of the project. Its name is a link when the repository is
// public; a private one is its name with a short note, and one that does not
// exist yet carries a "Planned" chip.
function Repository({ entry }: { entry: EcosystemEntry }) {
  const url = addressOf(entry)
  const exists = entry.source.kind !== 'planned'
  return (
    <li className="flex flex-col px-5 py-5 md:px-6">
      <img src={BRAND_TILES[entry.brand]} alt="" width={40} height={40} loading="lazy" className={`mb-4 h-10 w-10 ${exists ? '' : 'opacity-70'}`} />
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
      {exists && url === null && <p className="soon-note mt-2 self-start">{BUILT_IN_PUBLIC.privateNote}</p>}
      {!exists && <p className="label mt-2 text-[0.62rem]!">{entry.role}</p>}
      <p className="mt-3 text-[0.88rem] leading-normal text-ink-2">{entry.text}</p>
      {entry.stack !== undefined && <p className="mt-auto pt-4 font-mono text-[0.68rem] text-ink-3">{entry.stack}</p>}
    </li>
  )
}

export function BuiltInPublic() {
  // The first button of the row is the one that leads somewhere: the main
  // repository once it is public, the organisation's page while it is not,
  // and the roadmap while there is neither.
  const hasSource = KARNA_LINKS.repository !== null
  const hasOrganization = KARNA_LINKS.organization !== null
  const firstIsGithub = hasSource || hasOrganization
  return (
    <Section id="source" number="12" label="GitHub" title={BUILT_IN_PUBLIC.headline} lead={BUILT_IN_PUBLIC.text} scene="family">
      <Reveal>
        {!SOURCE_PUBLIC && (
          <p className="max-w-[68ch] rounded-[0.55rem] border border-line-strong bg-surface px-5 py-4 text-[0.95rem]">
            {BUILT_IN_PUBLIC.noAddressYet}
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
            <a href={ORGANIZATION_URL} rel="noopener noreferrer" className="text-link inline-flex items-center gap-1 break-all">
              {ORGANIZATION_URL.replace('https://', '')}
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </p>
        )}
      </Reveal>

      <Reveal className="mt-10 flex flex-wrap gap-3">
        {hasSource && (
          <SourceButton url={KARNA_LINKS.repository} variant="primary">
            View on GitHub
          </SourceButton>
        )}
        {!hasSource && KARNA_LINKS.organization !== null && (
          <OutButton url={KARNA_LINKS.organization} variant="primary">
            KARNA Labs on GitHub
          </OutButton>
        )}
        <DocButton slug="roadmap" fallback="/#roadmap" variant={firstIsGithub ? 'secondary' : 'primary'}>
          Roadmap
        </DocButton>
        <DocButton slug="ecosystem" fallback="/#next">
          The developer ecosystem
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
