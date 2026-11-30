import { ArrowRight } from 'lucide-react'
import { ConfiguredButton, DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { KARNA_LINKS, LICENSE_CHOSEN } from '../data/config'
import { CONTRIBUTION, LICENCE } from '../data/content'

// The terms a contribution is accepted under: what the chosen licence says
// about one, or that they are not defined while no licence is chosen. `null`
// for a chosen licence the site has nothing to say about.
const TERMS: string | null = LICENSE_CHOSEN ? LICENCE.contributions : CONTRIBUTION.termsUndecided

export function Contribution() {
  return (
    <Section id="contribute" number="13" label="Contribute" title={CONTRIBUTION.headline} lead={CONTRIBUTION.text}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <h3 className="label">Areas</h3>
          <ul className="mt-5 flex flex-wrap gap-2">
            {CONTRIBUTION.areas.map((area) => (
              <li
                key={area.name}
                className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-md border border-line-strong px-3 py-1.5 text-[0.88rem]"
              >
                {area.name}
                {area.planned !== undefined && (
                  <>
                    <span className="text-ink-2">{area.planned}</span>
                    <StatusChip status="planned" />
                  </>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-7 max-w-[52ch] text-[0.9rem] text-ink-2">{CONTRIBUTION.documents}</p>
          {TERMS !== null && <p className="mt-3 max-w-[52ch] text-[0.9rem] text-ink-2">{TERMS}</p>}
        </Reveal>

        <Reveal className="lg:col-span-7">
          <figure aria-labelledby="workflow-caption">
            <figcaption id="workflow-caption" className="label">
              The intended workflow
            </figcaption>
            <ol className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CONTRIBUTION.workflow.map((step, index) => (
                <li key={step} className="node relative px-4 py-3.5">
                  <span aria-hidden="true" className="font-mono text-[0.68rem] text-sun">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="mt-1.5 block text-[0.94rem] font-medium leading-snug">{step}</span>
                  {index < CONTRIBUTION.workflow.length - 1 && (
                    <ArrowRight size={14} aria-hidden="true" className="absolute right-3 top-3.5 text-ink-3" />
                  )}
                </li>
              ))}
            </ol>
          </figure>
          <div className="mt-8 flex flex-wrap gap-3">
            <DocButton slug="contributing" variant="primary">
              How to contribute
            </DocButton>
            <ConfiguredButton url={KARNA_LINKS.contributing}>Contributing Guide</ConfiguredButton>
            <ConfiguredButton url={KARNA_LINKS.goodFirstIssues}>Good First Issues</ConfiguredButton>
            <ConfiguredButton url={KARNA_LINKS.discussions}>GitHub Discussions</ConfiguredButton>
            <ConfiguredButton url={KARNA_LINKS.codeOfConduct}>Code of Conduct</ConfiguredButton>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
