import { Check } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { StatusChip } from '../components/StatusChip'
import { DESIGN_NOTE, RUNNING_TODAY } from '../data/content'
import { screens, type Screen } from '../data/screens'

// The three screenshots shown on the home page, in this order.
const SHOWN = ['home', 'assistant', 'home-night-kannada']

const shown: Screen[] = SHOWN.flatMap((id) => screens.filter((screen) => screen.id === id))

/** Real screenshots from the emulator in plain frames, beside the list of what runs. */
export function RunningToday() {
  return (
    <Section
      id="today"
      number="04"
      label="Running today"
      title="What runs today, in the emulator."
      lead="These are unedited screenshots of KARNA OS running in QEMU. Nothing here has run on a phone."
    >
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <ul
            tabIndex={0}
            aria-label="Screenshots from the emulator"
            className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0"
          >
            {shown.map((screen) => (
              <li key={screen.id} className="w-[62%] max-w-[270px] shrink-0 snap-center sm:w-auto">
                <figure>
                  <div className="overflow-hidden rounded-[0.65rem] border border-line-strong bg-surface">
                    <img
                      src={screen.src}
                      srcSet={`${screen.src} 1x, ${screen.src2x} 2x`}
                      width={screen.width}
                      height={screen.height}
                      alt={screen.alt}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full"
                    />
                  </div>
                  <figcaption className="mt-3 text-[0.8rem] leading-normal text-ink-2">{screen.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-[60ch] text-[0.9rem] text-ink-3">{DESIGN_NOTE}</p>
        </Reveal>

        <Reveal className="lg:col-span-5">
          <h3 className="label flex flex-wrap items-center gap-3">
            In the image today
            <StatusChip status="implemented" />
          </h3>
          <ul className="mt-5 border-t border-line">
            {RUNNING_TODAY.map((line) => (
              <li key={line} className="flex gap-3 border-b border-line py-3.5 text-[0.94rem] leading-normal">
                <Check size={16} aria-hidden="true" className="mt-1 shrink-0 text-ok" />
                {line}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  )
}
