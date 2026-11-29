import { ChevronDown } from 'lucide-react'
import { useRef, useState } from 'react'
import { DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { ROADMAP, ROADMAP_INTRO, ROADMAP_RESEARCH, type RoadmapPhase } from '../data/roadmap'
import { STATUS, STATUS_ORDER, type Status } from '../data/status'

const SEGMENT: Record<Status, string> = {
  implemented: 'bg-ok',
  'in-development': 'bg-sun',
  planned: 'bg-line-control',
  research: 'bg-research',
}

function count(phase: RoadmapPhase, status: Status): number {
  return phase.items.filter((item) => item.status === status).length
}

// "6 implemented, 1 planned": the phase's items counted by status.
function tally(phase: RoadmapPhase): string {
  return STATUS_ORDER.filter((status) => count(phase, status) > 0)
    .map((status) => `${count(phase, status)} ${STATUS[status].label.toLowerCase()}`)
    .join(', ')
}

function Phase({ phase, filter }: { phase: RoadmapPhase; filter: Status | null }) {
  const items = filter ? phase.items.filter((item) => item.status === filter) : phase.items
  if (items.length === 0) return null
  return (
    <li>
      <details className="group node overflow-hidden">
        <summary className="flex items-center gap-4 px-4 py-4 md:gap-6 md:px-6">
          <span className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-sun">
            Phase {phase.number}
          </span>
          <span className="min-w-0 flex-1 md:flex md:items-center md:gap-6">
            <span className="block text-[1.1rem] font-medium md:w-[13rem] md:shrink-0">{phase.name}</span>
            <span className="mt-1 hidden text-[0.88rem] text-ink-2 md:mt-0 md:block md:flex-1">{phase.summary}</span>
            <span className="mt-2 block md:mt-0 md:w-[15rem] md:shrink-0">
              {/* One segment per item, coloured by its status. The same counts follow in words. */}
              <span aria-hidden="true" className="flex gap-0.5">
                {phase.items.map((item) => (
                  <span key={item.name} className={`h-1 flex-1 rounded-full ${SEGMENT[item.status]}`} />
                ))}
              </span>
              <span className="mt-1.5 block font-mono text-[0.66rem] leading-normal text-ink-2">{tally(phase)}</span>
            </span>
          </span>
          <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-ink-2 transition-transform group-open:rotate-180" />
        </summary>
        <ul className="border-t border-line">
          {items.map((item) => (
            <li
              key={item.name}
              className="grid gap-x-6 gap-y-1.5 border-b border-line px-4 py-3.5 last:border-b-0 md:grid-cols-[15rem_9rem_1fr] md:px-6"
            >
              <span className="text-[0.95rem] font-medium leading-snug">{item.name}</span>
              <span>
                <StatusChip status={item.status} />
              </span>
              <span className="text-[0.88rem] leading-normal text-ink-2">{item.note}</span>
            </li>
          ))}
        </ul>
      </details>
    </li>
  )
}

export function Roadmap() {
  const [filter, setFilter] = useState<Status | null>(null)
  const list = useRef<HTMLOListElement>(null)

  const setAllOpen = (open: boolean) => {
    list.current?.querySelectorAll('details').forEach((details) => {
      details.open = open
    })
  }

  // Choosing a status opens every phase, so that what matches can be seen.
  const choose = (status: Status | null) => {
    setFilter(status)
    if (status) {
      window.requestAnimationFrame(() => {
        setAllOpen(true)
      })
    }
  }

  const filterButton = (status: Status | null, label: string) => (
    <button
      key={label}
      type="button"
      aria-pressed={filter === status}
      onClick={() => {
        choose(status)
      }}
      className="min-h-10 rounded-md border border-line-control px-3 font-mono text-[0.66rem] font-medium uppercase tracking-[0.1em] text-ink-2 transition-colors hover:text-ink aria-pressed:border-sun aria-pressed:text-ink"
    >
      {label}
    </button>
  )

  return (
    <Section
      id="roadmap"
      number="09"
      label="Roadmap"
      title="Eight phases, with the status of every item."
      lead={ROADMAP_INTRO}
    >
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Show items by status" className="flex flex-wrap gap-2">
            {filterButton(null, 'All')}
            {STATUS_ORDER.map((status) => filterButton(status, STATUS[status].label))}
          </div>
          <div className="flex gap-5 text-[0.86rem]">
            <button
              type="button"
              className="text-link min-h-10"
              onClick={() => {
                setAllOpen(true)
              }}
            >
              Open all
            </button>
            <button
              type="button"
              className="text-link min-h-10"
              onClick={() => {
                setAllOpen(false)
              }}
            >
              Close all
            </button>
          </div>
        </div>

        <ol ref={list} aria-label="Phases" className="mt-6 flex flex-col gap-2.5">
          {ROADMAP.map((phase) => (
            <Phase key={phase.id} phase={phase} filter={filter} />
          ))}
        </ol>

        {(filter === null || filter === 'research') && (
          <div className="mt-2.5 grid gap-x-6 gap-y-2 rounded-[0.55rem] border border-dashed border-line-strong px-4 py-4 md:grid-cols-[1fr_9rem_1fr] md:items-center md:px-6">
            <span className="text-[0.95rem] font-medium leading-snug">
              <span className="mb-1 block font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-ink-2">
                Beyond the phases
              </span>
              {ROADMAP_RESEARCH.name}
            </span>
            <span>
              <StatusChip status={ROADMAP_RESEARCH.status} />
            </span>
            <span className="text-[0.88rem] leading-normal text-ink-2">{ROADMAP_RESEARCH.note}</span>
          </div>
        )}

        <p aria-live="polite" className="sr-only">
          {filter ? `Showing items that are ${STATUS[filter].label.toLowerCase()}.` : 'Showing every item.'}
        </p>

        <div className="mt-8">
          <DocButton slug="roadmap">Read the full roadmap</DocButton>
        </div>
      </Reveal>
    </Section>
  )
}
