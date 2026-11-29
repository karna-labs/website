import { useEffect, useRef, type CSSProperties } from 'react'
import { DocButton } from '../components/Buttons'
import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { Prompt, Terminal, TerminalFrame } from '../components/Terminal'
import { KARNA_CONFIG, KARNA_LINKS, SOURCE_PUBLIC } from '../data/config'
import { BOOT_LINES, DEVELOPERS, RUN_COMMAND, TEST_LINES, buildLines } from '../data/developers'

// The run block: the command is typed once when the block scrolls into view,
// then the boot lines follow one by one. The text is in the page from the
// start, so a screen reader and the copy button always have all of it; only
// its appearance is animated, and not at all under reduced motion.
function RunTerminal() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-playing')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.classList.add('is-playing')
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={ref} className="typing">
      <TerminalFrame title="terminal" copyText={RUN_COMMAND} copyWhat="the run command">
        <span className="block">
          <Prompt />
          <span
            className="type-command inline-block"
            style={{ animationTimingFunction: `steps(${RUN_COMMAND.length})` }}
          >
            {RUN_COMMAND}
          </span>
        </span>
        {BOOT_LINES.map((line, index) => (
          <span key={line} className="type-line block text-ink-2" style={{ '--i': index } as CSSProperties}>
            {line}
            {index === BOOT_LINES.length - 1 && <span aria-hidden="true" className="type-caret" />}
          </span>
        ))}
      </TerminalFrame>
    </div>
  )
}

export function Developers() {
  return (
    <Section id="developers" number="08" label="Developers" title={DEVELOPERS.headline} lead={DEVELOPERS.text}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Reveal className="min-w-0">
          <h3 className="text-[1.3rem]">Build</h3>
          <div className="mt-5">
            <Terminal
              title="terminal"
              lines={buildLines(KARNA_LINKS.repository, KARNA_CONFIG.github.repositories.main)}
              copyWhat="the build commands"
            />
          </div>
          <p className="mt-5 text-[0.92rem] text-ink-2">{DEVELOPERS.buildNote}</p>
          {!SOURCE_PUBLIC && (
            <p className="mt-3 text-[0.86rem] text-ink-3">
              {KARNA_LINKS.repository === null ? DEVELOPERS.noAddressNote : DEVELOPERS.privateNote}
            </p>
          )}
        </Reveal>

        <Reveal className="min-w-0">
          <h3 className="text-[1.3rem]">Run</h3>
          <div className="mt-5">
            <RunTerminal />
          </div>
          <p className="mt-5 text-[0.92rem] text-ink-2">
            <code>make run</code> opens the device screen in a window and gives a root shell on the serial console.
            Leave with <code>karnactl poweroff</code>.
          </p>
          <div className="mt-6">
            <Terminal title="tests" lines={TEST_LINES} copyWhat="the test commands" />
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-10 flex flex-wrap gap-3">
        <DocButton slug="getting-started" variant="primary">
          Developer Setup
        </DocButton>
        <DocButton slug="architecture" fallback="/#architecture">
          Architecture
        </DocButton>
        <DocButton slug="build">Build Guide</DocButton>
        <DocButton slug="api">API Documentation</DocButton>
      </Reveal>
    </Section>
  )
}
