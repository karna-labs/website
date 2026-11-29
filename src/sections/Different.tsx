import { useRef, useState, type KeyboardEvent } from 'react'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { FEATURES, type FeatureGroup } from '../data/features'

function Lines({ group }: { group: FeatureGroup }) {
  return (
    <div>
      <h4 className="label">{group.heading}</h4>
      <ul className="mt-4 border-t border-line">
        {group.lines.map((line) => (
          <li key={line.text} className="border-b border-line py-3.5">
            <StatusChip status={line.status} />
            <p className="mt-2 text-[0.92rem] leading-normal">{line.text}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Seven features as tabs. Each panel separates what exists from what is planned. */
export function Different() {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const feature = FEATURES[active] ?? FEATURES[0]

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = FEATURES.length - 1
    let next: number
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = active === last ? 0 : active + 1
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = active === 0 ? last : active - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return
    event.preventDefault()
    setActive(next)
    tabs.current[next]?.focus()
  }

  if (!feature) return null

  return (
    <Section
      id="different"
      number="03"
      label="Different"
      title="What makes KARNA different?"
      lead="Seven things, each split into what exists in the emulator today and what is planned."
    >
      <Reveal className="grid gap-8 lg:grid-cols-12">
        <div
          role="tablist"
          aria-label="Features"
          aria-orientation="vertical"
          onKeyDown={onKeyDown}
          className="flex flex-wrap gap-2 lg:col-span-4 lg:flex-col lg:flex-nowrap lg:gap-0 lg:border-t lg:border-line"
        >
          {FEATURES.map((item, index) => {
            const selected = index === active
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabs.current[index] = element
                }}
                type="button"
                role="tab"
                id={`feature-tab-${item.id}`}
                aria-selected={selected}
                aria-controls="feature-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActive(index)
                }}
                className="group flex min-h-11 items-center gap-3 rounded-md border border-line-control px-3.5 text-left text-[0.92rem] text-ink-2 transition-colors hover:text-ink aria-selected:border-sun aria-selected:text-ink lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-1 lg:py-4 lg:text-[1.05rem]"
              >
                <span aria-hidden="true" className="hidden font-mono text-[0.7rem] text-ink-3 lg:inline">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="lg:flex-1">{item.name}</span>
                <span
                  aria-hidden="true"
                  className="hidden h-1.5 w-1.5 rounded-full bg-sun opacity-0 group-aria-selected:opacity-100 lg:block"
                />
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id="feature-panel"
          aria-labelledby={`feature-tab-${feature.id}`}
          tabIndex={0}
          className="card p-6 md:p-8 lg:col-span-8"
        >
          <h3 className="max-w-[30ch] text-[1.45rem] leading-tight">{feature.statement}</h3>
          <p className="mt-4 max-w-[64ch] text-ink-2">{feature.description}</p>

          {feature.stack && (
            <ol aria-label="The layers of the platform, top first" className="mt-7 grid max-w-md gap-1.5">
              {feature.stack.map((layer) => (
                <li
                  key={layer}
                  className="rounded-md border border-line-strong px-4 py-2 text-center font-mono text-[0.7rem] uppercase tracking-[0.1em]"
                >
                  {layer}
                </li>
              ))}
            </ol>
          )}

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <Lines group={feature.current} />
            <Lines group={feature.planned} />
          </div>

          {feature.note && <p className="mt-6 text-[0.86rem] text-ink-3">{feature.note}</p>}
        </div>
      </Reveal>
    </Section>
  )
}
