// A small router for a handful of routes. Addresses are real paths; a click
// on a link changes the page without loading the document again.

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { href, toSitePath } from './site'

export interface RouterLocation {
  /** The site path, such as "/docs/build/". */
  path: string
  /** The fragment without "#", or "". */
  hash: string
}

interface RouterValue {
  location: RouterLocation
  navigate: (to: string) => void
}

const RouterContext = createContext<RouterValue | null>(null)

function readLocation(): RouterLocation {
  return {
    path: toSitePath(window.location.pathname),
    hash: decodeURIComponent(window.location.hash.replace(/^#/, '')),
  }
}

/**
 * Scrolls to the element with this id. Returns false if there is none.
 * `jump` goes there at once; without it the page's own scroll behaviour
 * applies, which is a smooth scroll unless the person asked for less motion.
 */
export function scrollToId(id: string, jump = false): boolean {
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ behavior: jump ? 'instant' : 'auto' })
  return true
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<RouterLocation>(readLocation)
  // What the last change of address was: a link that was followed, or a
  // step through the browser's history, which restores the scroll itself.
  const lastChange = useRef<'load' | 'link' | 'history'>('load')

  useEffect(() => {
    const onPopState = () => {
      lastChange.current = 'history'
      setLocation(readLocation())
    }
    window.addEventListener('popstate', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  const navigate = useCallback((to: string) => {
    const [path = '/', hash = ''] = to.split('#')
    window.history.pushState(null, '', href(path) + (hash ? `#${hash}` : ''))
    lastChange.current = 'link'
    setLocation({ path, hash })
  }, [])

  // After a link is followed: go to the named heading, or to the top of the
  // new page. On first load the pages are drawn by script, so the browser's
  // own jump to a fragment has to be repeated here.
  const previousPath = useRef(location.path)
  useEffect(() => {
    const pathChanged = previousPath.current !== location.path
    previousPath.current = location.path
    if (lastChange.current === 'history') return
    const firstLoad = lastChange.current === 'load'
    const atHeading = location.hash !== '' && scrollToId(location.hash, pathChanged || firstLoad)
    if (!atHeading && lastChange.current === 'link' && (pathChanged || !location.hash)) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
    if (pathChanged) document.getElementById('main')?.focus({ preventScroll: true })
    // The fonts arrive after the first drawing and move the text a little,
    // so on first load the jump is made again once they are in.
    if (firstLoad && atHeading) {
      const hash = location.hash
      void document.fonts.ready.then(() => {
        if (lastChange.current === 'load') scrollToId(hash, true)
      })
    }
  }, [location])

  const value = useMemo(() => ({ location, navigate }), [location, navigate])
  return <RouterContext value={value}>{children}</RouterContext>
}

export function useRouter(): RouterValue {
  const value = use(RouterContext)
  if (!value) throw new Error('useRouter must be used inside RouterProvider')
  return value
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** A site path, such as "/docs/" or "/#roadmap". */
  to: string
}

/** A link to another page or section of this site. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter()
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to)
  }
  return (
    <a href={href(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}
