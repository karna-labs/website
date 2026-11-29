import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { IDENTITY } from '../data/content'

export function Identity() {
  return (
    <Section id="india" number="14" label="Identity" title={IDENTITY.headline} lead={IDENTITY.text}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="text-[1.5rem] font-medium leading-tight tracking-[-0.02em] text-sun">{IDENTITY.line}</p>
        </Reveal>
        <Reveal className="lg:col-span-8">
          <dl className="grid gap-x-10 border-t border-line sm:grid-cols-2">
            {IDENTITY.points.map((point) => (
              <div key={point.name} className="border-b border-line py-5">
                <dt className="flex flex-wrap items-center gap-2.5 text-[1rem] font-medium">
                  {point.name}
                  {'status' in point && <StatusChip status={point.status} />}
                </dt>
                <dd className="mt-2 text-[0.9rem] leading-normal text-ink-2">{point.text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  )
}
