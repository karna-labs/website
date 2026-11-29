import { Reveal } from '../components/Reveal'
import { Section } from '../components/Section'
import { WHY } from '../data/content'

export function Why() {
  return (
    <Section id="why" number="01" label="Why" title={WHY.headline}>
      <div className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="text-ink-2">{WHY.intro}</p>
          <ol className="mt-6 border-t border-line">
            {WHY.problems.map((problem, index) => (
              <li key={problem} className="flex gap-4 border-b border-line py-3.5">
                <span aria-hidden="true" className="pt-1 font-mono text-[0.7rem] text-ink-3">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-[0.98rem] leading-snug">{problem}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal className="lg:col-span-7">
          <p className="text-ink-2">{WHY.approach}</p>
          <div className="card mt-6 overflow-hidden">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">A traditional mobile operating system compared with the direction of KARNA OS</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="label px-4 py-3.5 font-medium md:px-6">
                    Traditional mobile OS
                  </th>
                  <th scope="col" className="label border-l border-line px-4 py-3.5 font-medium text-sun! md:px-6">
                    KARNA OS
                  </th>
                </tr>
              </thead>
              <tbody>
                {WHY.comparison.map((row) => (
                  <tr key={row.karna} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3.5 align-top text-[0.95rem] leading-snug text-ink-2 md:px-6">{row.traditional}</td>
                    <td className="border-l border-line px-4 py-3.5 align-top text-[0.95rem] font-medium leading-snug md:px-6">
                      {row.karna}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[0.86rem] text-ink-3">{WHY.footnote}</p>
        </Reveal>
      </div>
    </Section>
  )
}
