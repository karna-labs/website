import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from '../router'
import { topicPath } from '../routes'
import { StatusChip } from './StatusChip'

type Variant = 'primary' | 'secondary'

interface ButtonProps {
  variant?: Variant
  children: ReactNode
  className?: string
}

/** A button that goes to a page or section of this site. */
export function PageButton({ to, variant = 'secondary', children, className = '' }: ButtonProps & { to: string }) {
  return (
    <Link to={to} className={`btn btn-${variant} ${className}`}>
      {children}
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  )
}

/** A button that leaves this site. */
export function OutButton({ url, variant = 'secondary', children, className = '' }: ButtonProps & { url: string }) {
  return (
    <a href={url} rel="noopener noreferrer" className={`btn btn-${variant} ${className}`}>
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  )
}

/** Something that is named but has no address yet: plain text with a "Planned" chip. */
export function NotYet({ children }: { children: ReactNode }) {
  return (
    <span className="not-yet">
      {children}
      <StatusChip status="planned" />
    </span>
  )
}

/** A button to an outside address from the configuration, or plain text while the address is not set. */
export function ConfiguredButton({ url, variant, children }: ButtonProps & { url: string | null }) {
  if (url === null) return <NotYet>{children}</NotYet>
  return variant ? (
    <OutButton url={url} variant={variant}>
      {children}
    </OutButton>
  ) : (
    <OutButton url={url}>{children}</OutButton>
  )
}

/** What is shown where a button to GitHub would be, while the repositories have no address. */
export function SourcePending() {
  return <span className="source-pending">Source: opening soon</span>
}

/** A button to an address on GitHub, or the quiet "opening soon" chip while that address cannot be formed. */
export function SourceButton({ url, variant = 'secondary', children }: ButtonProps & { url: string | null }) {
  if (url === null) return <SourcePending />
  return (
    <OutButton url={url} variant={variant}>
      {children}
    </OutButton>
  )
}

/**
 * A button to a documentation page. If the page does not exist it goes to
 * `fallback`, a section of the home page, or is shown as planned.
 */
export function DocButton({
  slug,
  anchor,
  fallback,
  variant = 'secondary',
  children,
}: ButtonProps & { slug: string; anchor?: string; fallback?: string }) {
  const to = topicPath(slug, anchor) ?? fallback
  if (to === undefined) return <NotYet>{children}</NotYet>
  return (
    <PageButton to={to} variant={variant}>
      {children}
    </PageButton>
  )
}
