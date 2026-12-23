type EdgeArrowProps = {
  dir: 'left' | 'right'
  onClick: () => void
  disabled: boolean
  className?: string
}

/**
 * Carousel edge arrow: revealed on hover over the image strip (always visible
 * on touch/small screens), hairline circle that inverts on hover.
 */
export function EdgeArrow({ dir, onClick, disabled, className = '' }: EdgeArrowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 'left' ? 'Previous' : 'Next'}
      className={`flex h-12 w-12 items-center justify-center rounded-full bg-white/80 text-ink ring-1 ring-ink/15 backdrop-blur-sm transition-all duration-300 hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:hover:bg-white/80 disabled:hover:text-ink ${
        disabled ? 'opacity-30' : 'opacity-100 lg:opacity-0 lg:group-hover/carousel:opacity-100'
      } ${className}`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={dir === 'left' ? 'rotate-180' : ''}
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    </button>
  )
}

type DotsProps = {
  index: number
  maxIndex: number
  onGoTo: (i: number) => void
}

/** Horizontal dot indicator — one filled dot per slide page (same graphic as CapabilitySlider). */
export function Dots({ index, maxIndex, onGoTo }: DotsProps) {
  return (
    <div className="mt-12 flex items-center justify-center gap-3">
      {Array.from({ length: maxIndex + 1 }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onGoTo(i)}
          aria-label={`Go to slide ${i + 1}`}
          className={`h-2.5 w-2.5 rounded-full transition-colors duration-300 ${
            i === index ? 'bg-primary-600' : 'bg-ink/20 hover:bg-ink/40'
          }`}
        />
      ))}
    </div>
  )
}
