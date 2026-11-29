import { STATUS, type Status } from '../data/status'

/** The small label that says how far along something is. */
export function StatusChip({ status, className = '' }: { status: Status; className?: string }) {
  return <span className={`chip chip-${status} ${className}`}>{STATUS[status].label}</span>
}
