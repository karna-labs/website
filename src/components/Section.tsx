import type { ReactNode } from 'react'
import { SceneAnchor } from '../scene/SceneAnchor'
import type { SceneAnchorName } from '../scene/types'
import { Reveal } from './Reveal'

interface SectionProps {
  id: string
  /** The two-digit number shown in the label, such as "01". */
  number: string
  label: string
  title: string
  lead?: ReactNode
  children: ReactNode
  /** Draws the fine dot grid behind the section's content. */
  grid?: boolean
  /** Leaves room beside the heading for something the 3D scene draws there. */
  scene?: SceneAnchorName
}

/**
 * One numbered section of the home page. The heading and the content sit on
 * two translucent panels over the scene, with open sky between sections and
 * beside the heading.
 */
export function Section({ id, number, label, title, lead, children, grid = false, scene }: SectionProps) {
  const titleId = `${id}-title`
  return (
    <section id={id} aria-labelledby={titleId} className="relative">
      <div className="wrap py-7 md:py-10">
        <div className="grid gap-4 lg:grid-cols-12">
          <Reveal className="glass px-6 py-8 md:px-10 md:py-11 lg:col-span-8 xl:col-span-7">
            <p className="label">
              <b>{number}</b> — {label}
            </p>
            <h2 id={titleId} className="mt-5 max-w-[24ch] text-[1.9rem] md:text-[2.5rem]">
              {title}
            </h2>
            {lead !== undefined && <div className="lead mt-6 max-w-[62ch]">{lead}</div>}
          </Reveal>
          {scene !== undefined && <SceneAnchor name={scene} className="h-56 sm:h-64 lg:col-span-4 lg:h-auto lg:min-h-72 xl:col-span-5" />}
        </div>
        <div className="glass mt-4 overflow-hidden px-5 py-8 md:px-10 md:py-11">
          {grid && <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0" />}
          <div className="relative">{children}</div>
        </div>
      </div>
    </section>
  )
}
