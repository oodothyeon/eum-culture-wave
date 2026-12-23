import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { siteContent } from '../data/siteContent'

export default function HeroSky() {
  const { hero } = siteContent
  const rootRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', { y: 46, opacity: 0, duration: 1, stagger: 0.14, ease: 'power3.out', delay: 0.15 })
    }, rootRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      id={hero.id}
      ref={rootRef}
      className="relative flex min-h-dvh scroll-mt-24 flex-col justify-center overflow-hidden pb-24 pt-24 lg:pb-32 lg:pt-32"
    >
      {/* soft horizon glow */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-white/40 to-transparent" />

      <div className="mx-auto w-full max-w-7xl px-5 lg:px-8">
        {/* actual brand logo lockup */}
        <img
          src={siteContent.brand.logoImage}
          alt={`${siteContent.brand.nameEn} ${siteContent.brand.nameKo}`}
          className="hero-anim block h-12 w-auto sm:h-28 lg:h-40"
        />

        <p className="hero-anim mt-8 font-display text-sm font-semibold uppercase tracking-mega text-ink-600">
          {siteContent.brand.nameEn}
          {'\u2014'}
          {siteContent.brand.nameKo}
        </p>

        {/* oversized, tight-tracking display headline */}
        <h1 className="hero-anim mt-8 text-3xl font-bold tracking-tight text-ink sm:text-7xl lg:text-7xl">
          {hero.headline.split(', ').map((line, i) => (
            <span key={i} className="block">
              {line}
              {i === 0 && ','}
            </span>
          ))}
        </h1>

        <p className="hero-anim mt-6 font-display text-sm font-semibold uppercase tracking-mega text-ink-600 sm:text-base">
          {hero.subheadline}
        </p>

        {/* full-width 1px hairline + spaced uppercase metadata */}
        <div className="hero-anim mt-10 border-t border-ink/15 pt-5">
          <p className="text-xs font-semibold uppercase tracking-mega text-ink-600 sm:text-sm">
            {hero.categoryTags.join('\u2002/\u2002')}
          </p>
        </div>
      </div>

      {/* scroll cue */}
      <a
        href="#capabilities"
        className="hero-anim group absolute bottom-10 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-ink-600"
      >
        <span className="font-display text-sm uppercase tracking-mega font-semibold">{hero.scrollCue}</span>
        <svg
          className="animate-cue"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 4v16m0 0-6-6m6 6 6-6" />
        </svg>
      </a>
    </section>
  )
}
