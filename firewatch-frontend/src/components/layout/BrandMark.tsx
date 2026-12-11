/**
 * BrandMark — the Lookout wordmark's tower glyph (a fire lookout tower).
 * Traced from the approved "Lookout" mockup (MARK.b). Uses `currentColor`
 * so callers control color via text-* classes (typically `text-brand`).
 */
import type { SVGProps } from 'react'

export function BrandMark(props: Readonly<SVGProps<SVGSVGElement>>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M4.5 8.5 12 3l7.5 5.5z" fill="currentColor" />
      <rect x="6.5" y="8.5" width="11" height="5" />
      <path d="M8 13.5 6 21.5M16 13.5l2 8M8 13.5l9 8M16 13.5l-9 8" />
    </svg>
  )
}
