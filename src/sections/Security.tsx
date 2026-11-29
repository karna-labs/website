import { ConfiguredButton, DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { KARNA_LINKS } from '../data/config'
import { SECURITY_BUILT, SECURITY_GOALS, SECURITY_INTRO, SECURITY_LIMITS } from '../data/security'

export function Security() {
  return (
    <Section
      id="security"
      number="07"
      label="Security"
      title="Security is part of the architecture."
      lead={SECURITY_INTRO}
    >
      <Reveal>
        <h3 className="label flex flex-wrap items-center gap-3">
          The model as built
          <StatusChip status="implemented" />
        </h3>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECURITY_BUILT.map((fact) => (
            <li key={fact.title} className="card p-6">
              <h4 className="text-[1.05rem] font-medium tracking-[-0.01em]">{fact.title}</h4>
              <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-2">{fact.text}</p>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="mt-16 grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <h3 className="label">Status of the security goals</h3>
          <ul className="mt-5 border-t border-line">
            {SECURITY_GOALS.map((goal) => (
              <li key={goal.name} className="grid gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[13rem_1fr]">
                <div>
                  <p className="text-[0.98rem] font-medium leading-snug">{goal.name}</p>
                  <StatusChip status={goal.status} className="mt-2" />
                </div>
                <p className="text-[0.9rem] leading-normal text-ink-2">{goal.note}</p>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal className="lg:col-span-5">
          <h3 className="label">Known limits</h3>
          <ul className="mt-5 border-t border-line">
            {SECURITY_LIMITS.map((limit) => (
              <li key={limit} className="border-b border-line py-3.5 text-[0.92rem] leading-normal text-ink-2">
                {limit}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <DocButton slug="security">Read the security model</DocButton>
            <ConfiguredButton url={KARNA_LINKS.securityPolicy}>Security policy</ConfiguredButton>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
