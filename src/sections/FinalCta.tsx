import { DocButton, SourceButton } from '../components/Buttons'
import { HorizonDivider } from '../components/Horizon'
import { Reveal } from '../components/Reveal'
import { KARNA_LINKS } from '../data/config'
import { FINAL_CTA } from '../data/content'

export function FinalCta() {
  // The first button is the one that leads somewhere: GitHub once the
  // repositories have an address, the build guide until then.
  const hasSource = KARNA_LINKS.repository !== null
  return (
    <section aria-labelledby="cta-title">
      <div className="wrap py-7 md:py-10">
        <Reveal className="glass px-6 py-16 text-center md:py-24">
          <HorizonDivider />
          <h2 id="cta-title" className="mx-auto mt-10 max-w-[22ch] text-[2rem] md:text-[2.8rem]">
            {FINAL_CTA.line1} <span className="text-sun">{FINAL_CTA.line2}</span>
          </h2>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {hasSource && (
              <SourceButton url={KARNA_LINKS.repository} variant="primary">
                Explore GitHub
              </SourceButton>
            )}
            <DocButton slug="build" fallback="/#developers" variant={hasSource ? 'secondary' : 'primary'}>
              Start Building
            </DocButton>
            <DocButton slug="architecture" fallback="/#architecture">
              Read the Architecture
            </DocButton>
            {!hasSource && <SourceButton url={null}>Explore GitHub</SourceButton>}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
