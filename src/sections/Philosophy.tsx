import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { KARNA_CONFIG, LICENSE_CHOSEN } from '../data/config'
import { LICENCE, PHILOSOPHY } from '../data/content'

export function Philosophy() {
  return (
    <Section id="philosophy" number="15" label="Philosophy" title="Why open source.">
      <Reveal>
        <ol className="cell-grid rounded-[0.65rem] border border-line sm:grid-cols-2 lg:grid-cols-5">
          {PHILOSOPHY.map((item, index) => (
            <li key={item.name} className="p-6">
              <span aria-hidden="true" className="font-mono text-[0.7rem] text-ink-3">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-3 text-[1.08rem] font-medium">{item.name}</h3>
              <p className="mt-2 text-[0.9rem] leading-normal text-ink-2">{item.text}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Section>
  )
}

export function Licence() {
  return (
    <Section id="licence" number="16" label="Licence" title={LICENCE.headline}>
      <Reveal className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-[1.15rem] leading-snug">{LICENSE_CHOSEN ? LICENCE.chosen : LICENCE.undecided}</p>
          {LICENSE_CHOSEN && <p className="mt-4 max-w-[58ch] text-[0.95rem] text-ink-2">{LICENCE.files}</p>}
        </div>
        <div className="card p-6 lg:col-span-5">
          <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3 text-[0.92rem]">
            <dt className="label">Licence</dt>
            <dd className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              {LICENSE_CHOSEN ? (
                // The full name where the site knows it, then the identifier.
                <>
                  {LICENCE.name}
                  <span className="font-mono text-[0.86rem] text-ink-2">{LICENCE.identifier}</span>
                </>
              ) : (
                <>
                  To be selected
                  <StatusChip status="planned" />
                </>
              )}
            </dd>
            <dt className="label">Stage</dt>
            <dd>{KARNA_CONFIG.project.status}</dd>
            <dt className="label">Version</dt>
            <dd className="font-mono text-[0.86rem]">{KARNA_CONFIG.project.version}</dd>
          </dl>
          {!LICENSE_CHOSEN && <p className="mt-5 border-t border-line pt-4 text-[0.86rem] text-ink-2">{LICENCE.pending}</p>}
        </div>
      </Reveal>
    </Section>
  )
}
