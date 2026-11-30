import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { KARNA_CONFIG, KARNA_LINKS } from '../data/config'
import { HEADER_NAV } from '../data/navigation'
import { Link, useRouter } from '../router'
import { topicPath } from '../routes'
import { Mark } from './Mark'

const FOCUSABLE = 'a[href], button:not([disabled])'

/** The sticky bar at the top of every page, with a menu on small screens. */
export function Header() {
  const { location } = useRouter()
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const buildPath = topicPath('build') ?? '/#developers'

  const close = (returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) toggleRef.current?.focus()
  }

  // While the menu is open the page behind it cannot be scrolled or reached,
  // and the menu closes if the window grows to the desktop layout.
  useEffect(() => {
    if (!open) return
    const main = document.getElementById('main')
    const footer = document.querySelector('footer')
    document.documentElement.style.overflow = 'hidden'
    main?.setAttribute('inert', '')
    footer?.setAttribute('inert', '')
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onChange = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => {
      document.documentElement.style.overflow = ''
      main?.removeAttribute('inert')
      footer?.removeAttribute('inert')
      desktop.removeEventListener('change', onChange)
    }
  }, [open])

  // Escape closes the menu, and Tab stays inside the header while it is open.
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    if (event.key !== 'Tab') return
    const items = [...(headerRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
      (item) => item.offsetParent !== null,
    )
    const first = items[0]
    const last = items[items.length - 1]
    if (!first || !last) return
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const isCurrent = (to: string) => to === '/docs/' && location.path.startsWith('/docs/')

  return (
    <header
      ref={headerRef}
      onKeyDown={onKeyDown}
      className="header-glass sticky top-0 z-40 border-b border-line"
    >
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-ink"
          onClick={() => {
            close(false)
          }}
        >
          <Mark size={26} />
          <span className="text-[0.98rem] font-semibold tracking-[0.08em]">{KARNA_CONFIG.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {HEADER_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              aria-current={isCurrent(item.to) ? 'page' : undefined}
              className="rounded-md px-2.5 py-2 text-[0.86rem] whitespace-nowrap text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-ink xl:px-3.5"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 whitespace-nowrap lg:flex xl:gap-3">
          {KARNA_LINKS.organization === null ? (
            <span className="hidden items-center gap-2 px-3 py-2 text-[0.86rem] text-ink-2 xl:inline-flex">
              GitHub{' '}
              <span className="soon-note">opening soon</span>
            </span>
          ) : (
            <a
              href={KARNA_LINKS.organization}
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-[0.86rem] text-ink-2 transition-colors hover:text-ink"
            >
              GitHub
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <Link to={buildPath} className="btn btn-primary min-h-10! px-4! text-[0.86rem]!">
            Build KARNA OS
          </Link>
        </div>

        <button
          ref={toggleRef}
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-md text-ink lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => {
            setOpen((value) => !value)
          }}
        >
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto border-t border-line bg-page lg:hidden"
        >
          <nav aria-label="Main" className="wrap flex flex-col py-4">
            {HEADER_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isCurrent(item.to) ? 'page' : undefined}
                className="border-b border-line py-4 text-[1.15rem] text-ink"
                onClick={() => {
                  close(false)
                }}
              >
                {item.label}
              </Link>
            ))}
            {KARNA_LINKS.organization === null ? (
              <span className="flex items-center justify-between gap-3 border-b border-line py-4 text-[1.15rem] text-ink-2">
                GitHub{' '}
                <span className="soon-note">opening soon</span>
              </span>
            ) : (
              <a
                href={KARNA_LINKS.organization}
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 border-b border-line py-4 text-[1.15rem] text-ink"
              >
                GitHub
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
            <Link
              to={buildPath}
              className="btn btn-primary mt-6"
              onClick={() => {
                close(false)
              }}
            >
              Build KARNA OS
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
