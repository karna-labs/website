import { DocButton, OutButton } from '../components/Buttons'
import { HorizonDivider } from '../components/Horizon'
import { Reveal } from '../components/Reveal'
import { KARNA_LINKS } from '../data/config'
import { FINAL_CTA } from '../data/content'

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="border-t border-line">
      <div className="wrap py-24 text-center md:py-32">
        <Reveal>
          <HorizonDivider />
          <h2 id="cta-title" className="mx-auto mt-10 max-w-[22ch] text-[2rem] md:text-[2.8rem]">
            {FINAL_CTA.line1} <span className="text-sun">{FINAL_CTA.line2}</span>
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <OutButton url={KARNA_LINKS.repository} variant="primary">
              Explore GitHub
            </OutButton>
            <DocButton slug="build" fallback="/#developers">
              Start Building
            </DocButton>
            <DocButton slug="architecture" fallback="/#architecture">
              Read the Architecture
            </DocButton>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
