import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

interface SectionProps {
  id: string
  /** The two-digit number shown in the label, such as "01". */
  number: string
  label: string
  title: string
  lead?: ReactNode
  children: ReactNode
  /** Draws the fine dot grid behind the section. */
  grid?: boolean
}

/** One numbered section of the home page, separated from the last by a hairline. */
export function Section({ id, number, label, title, lead, children, grid = false }: SectionProps) {
  const titleId = `${id}-title`
  return (
    <section id={id} aria-labelledby={titleId} className="relative border-t border-line">
      {grid && <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0" />}
      <div className="wrap relative py-20 md:py-28">
        <Reveal>
          <p className="label">
            <b>{number}</b> — {label}
          </p>
          <h2 id={titleId} className="mt-5 max-w-[24ch] text-[1.9rem] md:text-[2.5rem]">
            {title}
          </h2>
          {lead !== undefined && <div className="lead mt-6 max-w-[62ch]">{lead}</div>}
        </Reveal>
        <div className="mt-12 md:mt-14">{children}</div>
      </div>
    </section>
  )
}
