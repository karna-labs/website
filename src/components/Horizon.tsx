// The site's one motif: a sun on its path above a horizon. Decorative, so it
// is hidden from screen readers.

/** The motif, small, above the final call to action. */
export function HorizonDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 120"
      className={`mx-auto block h-auto w-full max-w-[30rem] ${className}`}
      fill="none"
    >
      <path
        d="M20 104 Q 240 -70 460 104"
        stroke="var(--color-sun)"
        strokeOpacity="0.6"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeDasharray="0.1 7"
      />
      <circle cx="152" cy="31" r="20" fill="var(--color-sun)" fillOpacity="0.08" />
      <circle cx="152" cy="31" r="6" fill="var(--color-sun)" />
      <path d="M0 112 Q 240 86 480 112" stroke="var(--color-line-strong)" strokeWidth="1" />
    </svg>
  )
}
