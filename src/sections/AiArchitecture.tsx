import { ArrowDown } from 'lucide-react'
import { DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { AI_FLOW, AI_LIMITS, AI_PRINCIPLE, AI_SAFEGUARDS, type FlowStage } from '../data/ai'

// One stage of the flow. Parts that exist are drawn solid; planned parts are
// dashed and dimmer, and every part says which it is in words as well.
function Stage({ stage, step }: { stage: FlowStage; step: number }) {
  const endpoint = stage.parts.length === 0
  return (
    <li>
      {step > 0 && (
        <div aria-hidden="true" className="flex justify-center py-1.5 text-ink-3">
          <ArrowDown size={16} />
        </div>
      )}
      <div className={endpoint ? 'rounded-full border border-line-control px-5 py-2.5 text-center' : 'node p-4 md:p-5'}>
        <div className={endpoint ? '' : 'md:flex md:items-baseline md:gap-5'}>
          <p
            className={`font-mono text-[0.76rem] font-medium uppercase tracking-[0.12em] ${
              endpoint ? '' : 'md:w-[11rem] md:shrink-0'
            }`}
          >
            {stage.name}
          </p>
          <p className={`text-[0.86rem] leading-snug text-ink-2 ${endpoint ? 'mt-0.5' : 'mt-1.5 md:mt-0'}`}>{stage.role}</p>
        </div>
        {!endpoint && (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {stage.parts.map((part) => (
              <li
                key={part.name}
                className={`rounded-md border px-3.5 py-3 ${
                  part.status === 'implemented' ? 'border-line-strong bg-raised' : 'border-dashed border-line-strong'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-[0.9rem] font-medium ${part.status === 'implemented' ? '' : 'text-ink-2'}`}>
                    {part.name}
                  </span>
                  <StatusChip status={part.status} />
                </div>
                <p className="mt-1.5 text-[0.8rem] leading-snug text-ink-2">{part.detail}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}

export function AiArchitecture() {
  return (
    <Section
      id="ai"
      number="06"
      label="KARNA AI"
      title="The assistant asks permission like everything else."
      lead="A request travels from the person to the system and back. The solid parts exist today; the dashed parts are planned."
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <figure aria-labelledby="ai-flow-caption">
            <figcaption id="ai-flow-caption" className="label mb-5">
              The flow of a request
            </figcaption>
            <ol>
              {AI_FLOW.map((stage, index) => (
                <Stage key={stage.id} stage={stage} step={index} />
              ))}
            </ol>
          </figure>
        </Reveal>

        <Reveal className="lg:col-span-5">
          <blockquote className="border-l-2 border-sun pl-5 text-[1.12rem] leading-snug">{AI_PRINCIPLE}</blockquote>

          <h3 className="label mt-10 flex flex-wrap items-center gap-3">
            How the model is kept in check
            <StatusChip status="implemented" />
          </h3>
          <ul className="mt-4 border-t border-line">
            {AI_SAFEGUARDS.map((line) => (
              <li key={line} className="border-b border-line py-3 text-[0.92rem] leading-normal">
                {line}
              </li>
            ))}
          </ul>

          <h3 className="label mt-10">Its limits today</h3>
          <ul className="mt-4 border-t border-line">
            {AI_LIMITS.map((line) => (
              <li key={line} className="border-b border-line py-3 text-[0.92rem] leading-normal text-ink-2">
                {line}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <DocButton slug="ai">Read about KARNA AI</DocButton>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}
