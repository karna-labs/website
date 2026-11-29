import { useEffect, useRef, type ReactNode } from 'react'

// One observer for the whole page. An element is shown the first time any
// part of it comes into view, and is then left alone.
let observer: IntersectionObserver | null = null

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer?.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  )
  return observer
}

/** Fades its content in, once, when it is scrolled into view. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const shared = getObserver()
    if (!shared) {
      element.classList.add('is-visible')
      return
    }
    shared.observe(element)
    return () => {
      shared.unobserve(element)
    }
  }, [])

  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}
