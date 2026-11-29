import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { EARLY } from '../data/content'
import { STATUS, STATUS_NOTE, STATUS_ORDER } from '../data/status'

/** The statement of where the project stands, and the legend for the status chips. */
export function Early() {
  return (
    <Section id="status" number="00" label="Status" title={EARLY.title} lead={EARLY.text}>
      <div className="grid gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="max-w-[52ch] text-ink-2">{EARLY.detail}</p>
        </Reveal>
        <Reveal className="lg:col-span-7">
          <div className="card p-6 md:p-7">
            <h3 className="label">How to read this site</h3>
            <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {STATUS_ORDER.map((status) => (
                <div key={status}>
                  <dt>
                    <StatusChip status={status} />
                  </dt>
                  <dd className="mt-2 text-[0.9rem] leading-normal text-ink-2">{STATUS[status].meaning}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 border-t border-line pt-5 text-[0.95rem]">{STATUS_NOTE}</p>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
