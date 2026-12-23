import { useState } from 'react'

type SmartImageProps = {
  src: string
  alt: string
  className?: string
}

/**
 * Renders an <img> for `src`. If the file does not exist yet
 * (onError), it swaps to a styled placeholder box that shows the
 * expected filename, so the layout never breaks.
 */
export default function SmartImage({ src, alt, className }: SmartImageProps) {
  const [failed, setFailed] = useState(false)
  const filename = src.split('/').pop() ?? src

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed border-primary-600/30 bg-white/50 text-primary-700 ${className ?? ''}`}
        role="img"
        aria-label={`${alt} (placeholder: ${filename})`}
      >
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-4.5-4.5L6 21" />
        </svg>
        <span className="px-3 text-center font-display text-sm leading-tight">{filename}</span>
        <span className="pb-1 text-sm font-medium uppercase tracking-wide text-primary-600/60">
          image placeholder
        </span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
