import { DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { CLI_PLAN, IDE_PLAN, NEXT, NEXT_RESEARCH, STAGES, type Stage, type ToolPlan } from '../data/next'

// One stage of the plan: Now, Next or Later, with the status of each item.
function StageCard({ stage }: { stage: Stage }) {
  return (
    <li className="node flex min-w-0 flex-col px-5 py-5 md:px-6">
      <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-sun">{stage.name}</p>
      <h3 className="mt-2 text-[1.15rem] font-medium">{stage.title}</h3>
      <ul className="mt-4 border-t border-line">
        {stage.items.map((item) => (
          <li key={item.name} className="border-b border-line py-3.5 last:border-b-0">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <span className="text-[0.95rem] font-medium leading-snug">{item.name}</span>
              <StatusChip status={item.status} />
            </div>
            <p className="mt-1.5 text-[0.86rem] leading-normal text-ink-2">{item.note}</p>
          </li>
        ))}
      </ul>
    </li>
  )
}

// One of the two planned tools, with the features it is planned to have.
function ToolCard({ tool }: { tool: ToolPlan }) {
  const titleId = `next-${tool.id}-title`
  return (
    <article aria-labelledby={titleId} className="card flex min-w-0 flex-col p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h3 id={titleId} className="text-[1.3rem]">
          {tool.name}
        </h3>
        <StatusChip status={tool.status} />
      </div>
      <p className="mt-2 font-mono text-[0.72rem] text-ink-3">
        Repository: {tool.repository}, which does not exist yet
      </p>
      <p className="mt-4 text-[0.95rem] text-ink-2">{tool.text}</p>
      <p className="label mt-6">{tool.featuresLabel}</p>
      <ul className="mt-3 border-t border-line">
        {tool.features.map((feature) => (
          <li key={feature.command ?? feature.text} className="border-b border-line py-3 text-[0.9rem] leading-normal">
            {feature.command !== undefined ? (
              <>
                <code className="text-ink">{feature.command}</code>
                <span className="text-ink-2"> — {feature.text}</span>
              </>
            ) : (
              <span className="text-ink-2">{feature.text}</span>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-5 text-[0.88rem] leading-normal text-ink-2">{tool.note}</p>
    </article>
  )
}

/** The plan for the developer ecosystem: three stages, then the IDE and the command-line tool. */
export function Next() {
  return (
    <Section id="next" number="10" label="What comes next" title={NEXT.headline} lead={NEXT.lead} scene="beacons">
      <Reveal>
        <ol aria-label="Stages" className="grid gap-2.5 lg:grid-cols-3">
          {STAGES.map((stage) => (
            <StageCard key={stage.id} stage={stage} />
          ))}
        </ol>

        <div className="mt-2.5 grid gap-x-6 gap-y-2 rounded-[0.55rem] border border-dashed border-line-strong px-5 py-4 md:grid-cols-[1fr_9rem_1fr] md:items-center md:px-6">
          <span className="text-[0.95rem] font-medium leading-snug">
            <span className="mb-1 block font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-ink-2">
              Research
            </span>
            {NEXT_RESEARCH.name}
          </span>
          <span>
            <StatusChip status={NEXT_RESEARCH.status} />
          </span>
          <span className="text-[0.88rem] leading-normal text-ink-2">{NEXT_RESEARCH.note}</span>
        </div>
      </Reveal>

      <Reveal className="mt-12 grid gap-4 lg:grid-cols-2">
        <ToolCard tool={IDE_PLAN} />
        <ToolCard tool={CLI_PLAN} />
      </Reveal>

      <Reveal className="mt-8">
        <DocButton slug="ecosystem">Read the developer ecosystem</DocButton>
      </Reveal>
    </Section>
  )
}
