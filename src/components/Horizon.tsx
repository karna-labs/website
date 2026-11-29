// The site's one motif: a sun on its path above a horizon. Decorative, so it
// is hidden from screen readers.

/**
 * The wide drawing behind the hero on large screens. The sun's dotted path
 * rises from the horizon between the two columns, passes over the stack and
 * leaves to the right; the horizon is a shallow curve along the bottom.
 * The drawing stretches to its box, so the sun is a separate round element
 * placed on the path by percentages.
 */
export function HeroHorizon() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" fill="none">
        <path
          d="M45 100 Q 85 -88 125 100"
          stroke="var(--color-sun)"
          strokeOpacity="0.7"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeDasharray="0.1 8"
          vectorEffect="non-scaling-stroke"
        />
        <path d="M0 100 Q 50 93 100 100" stroke="var(--color-line-strong)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* The point of the path at 58% of the width. */}
      <span className="absolute left-[58%] top-[48.8%] block h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun shadow-[0_0_0_14px_rgb(242_167_59_/_0.08)]" />
    </div>
  )
}

/** The same motif, small: above the stack on small screens, and above the final call to action. */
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
