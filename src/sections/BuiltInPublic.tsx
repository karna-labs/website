import { ConfiguredButton, DocButton, OutButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { KARNA_LINKS, SOURCE_PUBLIC } from '../data/config'
import { BUILT_IN_PUBLIC } from '../data/content'

export function BuiltInPublic() {
  return (
    <Section id="source" number="11" label="GitHub" title={BUILT_IN_PUBLIC.headline} lead={BUILT_IN_PUBLIC.text}>
      <Reveal>
        {!SOURCE_PUBLIC && (
          <p className="mb-8 max-w-[68ch] rounded-[0.55rem] border border-line-strong bg-surface px-5 py-4 text-[0.95rem]">
            {BUILT_IN_PUBLIC.notYetPublic}
          </p>
        )}
        <p className="font-mono text-[0.8rem] text-ink-2">
          <span className="sr-only">Repository address: </span>
          {KARNA_LINKS.repository.replace('https://', '')}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <OutButton url={KARNA_LINKS.repository} variant="primary">
            {SOURCE_PUBLIC ? 'View on GitHub' : 'GitHub Repository'}
          </OutButton>
          <ConfiguredButton url={KARNA_LINKS.issues}>Issues</ConfiguredButton>
          <ConfiguredButton url={KARNA_LINKS.discussions}>Discussions</ConfiguredButton>
          <DocButton slug="roadmap" fallback="/#roadmap">
            Roadmap
          </DocButton>
          <DocButton slug="contributing" fallback="/#contribute">
            Contributing
          </DocButton>
          <DocButton slug="security" fallback="/#security">
            Security
          </DocButton>
        </div>
      </Reveal>
    </Section>
  )
}
