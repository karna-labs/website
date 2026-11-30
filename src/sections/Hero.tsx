import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { PageButton, SourceButton } from '../components/Buttons'
import { HERO_STACK } from '../data/architecture'
import { KARNA_LINKS } from '../data/config'
import { HERO, TRUST_BADGES } from '../data/content'
import { Link } from '../router'
import { topicPath } from '../routes'
import { SceneAnchor } from '../scene/SceneAnchor'

function StackBox({ name, detail, index }: { name: string; detail: string; index: number }) {
  return (
    <div className="node stack-layer px-4 py-3" style={{ '--i': index } as CSSProperties}>
      <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.12em] text-ink">{name}</p>
      <p className="mt-1 text-[0.8rem] leading-snug text-ink-2">{detail}</p>
    </div>
  )
}

// The stack as real text: an ordered list of layers. A pulse travels down
// the line that joins them.
function HeroStack() {
  return (
    <figure aria-labelledby="hero-stack-caption" className="mx-auto w-full max-w-[26rem] lg:mr-0">
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-px bg-line-strong" />
        <div
          aria-hidden="true"
          className="stack-pulse absolute left-1/2 h-12 w-[3px] -translate-x-1/2 rounded-full bg-linear-to-b from-transparent via-sun to-transparent"
        />
        <ol className="relative flex flex-col gap-5">
          {HERO_STACK.map((layer, index) => (
            <li key={layer.name} className={layer.split ? 'grid grid-cols-2 gap-3' : undefined}>
              <StackBox name={layer.name} detail={layer.detail} index={index} />
              {layer.split && <StackBox name={layer.split.name} detail={layer.split.detail} index={index} />}
            </li>
          ))}
        </ol>
      </div>
      <figcaption id="hero-stack-caption" className="label mt-4">
        The stack, from the assistant down to the hardware
      </figcaption>
    </figure>
  )
}

export function Hero() {
  const architecture = topicPath('architecture') ?? '/#architecture'
  const build = topicPath('build') ?? '/#developers'
  return (
    <section aria-labelledby="hero-title" className="relative">
      {/* The first screen: the words on the left, and on the right the box
          where the 3D scene floats its sun above the sea. */}
      <div className="wrap relative grid items-center gap-4 pt-4 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-10 lg:py-16">
        <div className="hero-copy relative lg:col-span-7">
          <p className="label flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 rounded-full bg-sun" />
            {HERO.eyebrow}
          </p>
          <h1 id="hero-title" className="mt-6 max-w-[15ch] text-[2.45rem] leading-[1.06] sm:text-[3.2rem] lg:text-[3.8rem]">
            {HERO.headline}
          </h1>
          <p className="mt-7 max-w-[40ch] text-[1.15rem] font-medium leading-snug">{HERO.supporting}</p>
          <p className="lead mt-4 max-w-[54ch]">{HERO.description}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <PageButton to="/#why" variant="primary">
              Explore KARNA OS
            </PageButton>
            <SourceButton url={KARNA_LINKS.repository}>View on GitHub</SourceButton>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2 text-[0.92rem]">
            <Link to={architecture} className="text-link inline-flex items-center gap-1.5">
              Read the Architecture
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link to={build} className="text-link inline-flex items-center gap-1.5">
              Build KARNA OS
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
            {KARNA_LINKS.repository === null && KARNA_LINKS.organization !== null && (
              <a href={KARNA_LINKS.organization} rel="noopener noreferrer" className="text-link inline-flex items-center gap-1.5">
                KARNA Labs on GitHub
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <SceneAnchor name="emblem" className="-order-1 h-56 sm:h-72 lg:order-none lg:col-span-5 lg:h-[30rem]" />
      </div>

      <div className="wrap relative grid gap-4 pb-6 lg:grid-cols-12">
        <div className="glass px-6 py-8 md:px-10 lg:col-span-7">
          <p className="text-[1.02rem] text-ink">{HERO.motto}</p>
          <ul aria-label="What the project stands for" className="mt-5 flex flex-wrap gap-2">
            {TRUST_BADGES.map((badge) => (
              <li
                key={badge}
                className="rounded-md border border-line-strong bg-page px-3 py-1.5 font-mono text-[0.66rem] font-medium uppercase tracking-[0.12em] text-ink-2"
              >
                {badge}
              </li>
            ))}
          </ul>
        </div>
        <div className="glass px-6 py-8 md:px-8 lg:col-span-5">
          <HeroStack />
        </div>
      </div>
    </section>
  )
}
