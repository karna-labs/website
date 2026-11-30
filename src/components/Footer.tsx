import { ArrowUpRight } from 'lucide-react'
import { KARNA_CONFIG, KARNA_LINKS } from '../data/config'
import { FOOTER } from '../data/content'
import { FOOTER_NAV } from '../data/navigation'
import { Link } from '../router'
import { Mark } from './Mark'

export function Footer() {
  return (
    <footer className="footer-glass mt-10 border-t border-line">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="flex items-center gap-2.5">
            <Mark size={28} />
            <span className="font-semibold tracking-[0.08em]">{KARNA_CONFIG.name}</span>
          </div>
          <p className="mt-4 max-w-[38ch] text-ink-2">{KARNA_CONFIG.fullName}</p>
          <p className="mt-6 max-w-[46ch] text-[0.86rem] text-ink-2">{FOOTER.line}</p>
          <p className="mt-2 max-w-[46ch] text-[0.86rem] text-ink-2">
            {FOOTER.developedBy}{' '}
            {KARNA_LINKS.organization === null ? (
              FOOTER.developer
            ) : (
              <a href={KARNA_LINKS.organization} rel="noopener noreferrer" className="text-link">
                {FOOTER.developer}
              </a>
            )}
            .
          </p>
          <p className="mt-2 max-w-[46ch] text-[0.86rem] text-ink-3">{FOOTER.privacy}</p>
        </div>

        <nav aria-label="Footer" className="md:col-span-6">
          <ul className="grid grid-cols-2 gap-x-8 gap-y-3 text-[0.92rem] sm:grid-cols-3">
            <li>
              {KARNA_LINKS.organization === null ? (
                <span className="inline-flex flex-wrap items-baseline gap-x-2 text-ink-2">
                  GitHub{' '}
                  <span className="soon-note">opening soon</span>
                </span>
              ) : (
                <a href={KARNA_LINKS.organization} rel="noopener noreferrer" className="text-link inline-flex items-center gap-1">
                  GitHub
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </li>
            {FOOTER_NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="text-link">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="wrap py-6 font-mono text-[0.7rem] tracking-[0.06em] text-ink-3">{FOOTER.copyright}</p>
      </div>
    </footer>
  )
}
