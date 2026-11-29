import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { PRINCIPLES } from '../data/content'

export function Principles() {
  return (
    <Section id="principles" number="02" label="Principles" title="Six principles the platform is held to.">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PRINCIPLES.map((principle, index) => (
          <li key={principle.name}>
            <Reveal className="card flex h-full flex-col p-6">
              <p aria-hidden="true" className="font-mono text-[0.7rem] text-ink-3">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-[1.2rem]">{principle.name}</h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-2">{principle.text}</p>
              <p className="mt-auto pt-6 text-[0.86rem] leading-normal">
                <span className="label mb-1.5 block border-t border-line pt-4 text-[0.62rem]!">Today</span>
                {principle.today}
              </p>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  )
}
