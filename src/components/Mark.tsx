import markSvg from '../assets/brand/mark.svg?raw'

/**
 * The project's mark, from the brand kit. The drawing is placed in the page
 * itself so that its lines can take the colour of the text around it.
 */
export function Mark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 [&>svg]:block [&>svg]:h-full [&>svg]:w-full ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: markSvg }}
    />
  )
}
