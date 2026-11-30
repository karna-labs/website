import { ChevronDown } from 'lucide-react'
import { DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import {
  ARCHITECTURE_NOTE,
  LAYERS,
  PROPOSED_LAYOUT,
  PROPOSED_LAYOUT_NOTE,
  REPOSITORY_LAYOUT,
  REPOSITORY_LAYOUT_NOTE,
  RESEARCH_NOTE,
  RESEARCH_STACK,
  type Layer,
  type TreeEntry,
} from '../data/architecture'
import { STATUS_ORDER, type Status } from '../data/status'

// The statuses present in a layer, in the usual order, for its closed row.
function statusesOf(layer: Layer): Status[] {
  return STATUS_ORDER.filter((status) => layer.parts.some((part) => part.status === status))
}

function LayerRow({ layer, index }: { layer: Layer; index: number }) {
  return (
    <li>
      <details className="group node overflow-hidden" open={layer.id === 'services'}>
        <summary className="flex items-start gap-4 px-4 py-4 md:items-center md:px-6">
          <span aria-hidden="true" className="pt-0.5 font-mono text-[0.7rem] text-ink-3 md:pt-0">
            L{LAYERS.length - 1 - index}
          </span>
          <span className="min-w-0 flex-1 md:flex md:items-center md:gap-6">
            <span className="block font-mono text-[0.8rem] font-medium uppercase tracking-[0.12em] md:w-[17rem] md:shrink-0">
              {layer.name}
            </span>
            <span className="mt-1.5 block text-[0.88rem] leading-snug text-ink-2 md:mt-0 md:flex-1">{layer.summary}</span>
            <span className="mt-3 flex flex-wrap gap-1.5 md:mt-0 md:justify-end">
              {statusesOf(layer).map((status) => (
                <StatusChip key={status} status={status} />
              ))}
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-ink-2 transition-transform group-open:rotate-180 md:mt-0"
          />
        </summary>
        <ul className="cell-grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {layer.parts.map((part) => (
            <li key={part.name} className="px-4 py-4 md:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[0.95rem] font-medium">{part.name}</span>
                <StatusChip status={part.status} />
              </div>
              <p className="mt-2 text-[0.86rem] leading-normal text-ink-2">{part.detail}</p>
            </li>
          ))}
        </ul>
      </details>
    </li>
  )
}

// How far each level of a tree is set in from the one above it.
const TREE_INDENT = ['', 'pl-5', 'pl-10'] as const

function Tree({ entries }: { entries: TreeEntry[] }) {
  return (
    <ul className="font-mono text-[0.76rem] leading-[1.9]">
      {entries.map((entry, index) => (
        <li key={`${entry.path}-${index}`} className={`flex gap-4 ${TREE_INDENT[entry.depth]}`}>
          <span className={`shrink-0 whitespace-nowrap ${entry.depth === 0 ? 'text-ink' : 'text-ink-2'}`}>{entry.path}</span>
          {entry.detail && <span className="hidden min-w-0 text-ink-3 sm:inline">{entry.detail}</span>}
        </li>
      ))}
    </ul>
  )
}

export function Architecture() {
  return (
    <Section
      id="architecture"
      number="05"
      label="Architecture"
      title="Six layers, from the apps down to the hardware."
      lead="Each layer opens to show what is in it and how far along each part is. An app reaches a system service only through the SDK and the service bus."
      grid
      scene="layers"
    >
      <Reveal>
        <ol aria-label="The layers of KARNA OS, top first" className="flex flex-col gap-2.5">
          {LAYERS.map((layer, index) => (
            <LayerRow key={layer.id} layer={layer} index={index} />
          ))}
        </ol>
        <p className="mt-6 max-w-[70ch] text-[0.92rem] text-ink-2">{ARCHITECTURE_NOTE}</p>
        <div className="mt-7">
          <DocButton slug="architecture">Read the Architecture</DocButton>
        </div>
      </Reveal>

      <div className="mt-16 grid gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <figure aria-labelledby="research-caption" className="h-full rounded-[0.65rem] border border-dashed border-line-strong p-6 md:p-7">
            <figcaption id="research-caption" className="flex flex-wrap items-center gap-3">
              <span className="label">Long-term research direction</span>
              <StatusChip status="research" />
            </figcaption>
            <ol className="mt-6 flex flex-col gap-2">
              {RESEARCH_STACK.map((layer) => (
                <li
                  key={layer}
                  className="rounded-md border border-dashed border-line-control px-4 py-2.5 text-center font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink-2"
                >
                  {layer}
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[0.88rem] leading-relaxed text-ink-2">{RESEARCH_NOTE}</p>
          </figure>
        </Reveal>

        <Reveal className="lg:col-span-8">
          <div className="grid h-full gap-6 sm:grid-cols-5">
            <div className="card p-6 sm:col-span-3">
              <h3 className="label">The repositories today</h3>
              <div className="mt-5">
                <Tree entries={REPOSITORY_LAYOUT} />
              </div>
              <p className="mt-5 text-[0.82rem] leading-normal text-ink-3">{REPOSITORY_LAYOUT_NOTE}</p>
            </div>
            <div className="rounded-[0.65rem] border border-dashed border-line-strong p-6 sm:col-span-2">
              <h3 className="label flex flex-wrap items-center gap-2">
                Proposed
                <span className="normal-case tracking-normal text-ink-3">long-term arrangement</span>
              </h3>
              <div className="mt-5">
                <Tree entries={PROPOSED_LAYOUT} />
              </div>
              <p className="mt-5 text-[0.82rem] leading-normal text-ink-3">{PROPOSED_LAYOUT_NOTE}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
