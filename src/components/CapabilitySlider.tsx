import { useEffect, useRef } from 'react'

import { gsap } from 'gsap'

import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { siteContent } from '../data/siteContent'

import { useCarousel } from '../hooks/useCarousel'

import SmartImage from './SmartImage'

import { Dots, EdgeArrow } from './SliderControls'

gsap.registerPlugin(ScrollTrigger)

/**
 * OUR CAPABILITIES — GSAP ScrollTrigger pinned section (desktop).
 * Left: step text 01-04 with clickable dot indicator. Right: full-bleed cross-fading
 * photos masked transparent at top/bottom (header-gradient height) so the sky shows
 * through. Mobile: plain vertical stack, no pinning.
 */

export default function CapabilitySlider() {
  const { capabilities } = siteContent
  const cards = capabilities.cards
  const carousel = useCarousel(cards.length)

  const sectionRef = useRef<HTMLElement>(null)
  const textRefs = useRef<(HTMLDivElement | null)[]>([])
  const photoRefs = useRef<(HTMLDivElement | null)[]>([])
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([])
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const tlRef = useRef<gsap.core.Timeline | null>(null)

  // must stay identical to the tokens: primary-600 / ink @ 18% (GSAP needs concrete colors to tween)
  // identical tokens to SliderControls Dots (bg-primary-600 / bg-ink/20, 300ms color transition)
  const DOT_ACTIVE = '#4E8CC4'
  const DOT_IDLE = 'rgba(38, 31, 31, 0.2)'

  // jump the pinned scroll to just past step i's fade-in, so its text is fully visible
  const goToStep = (i: number) => {
    const st = triggerRef.current
    const tl = tlRef.current
    if (!st || !tl) return
    const progress = Math.min(1, (i + 0.4) / tl.duration())
    // 'instant' (not 'auto') — CSS scroll-behavior:smooth would otherwise turn this
    // into a smooth sweep that flashes intermediate steps (잔상)
    window.scrollTo({ top: st.start + progress * (st.end - st.start), behavior: 'instant' })
    // snap the scrubbed timeline too, or its smoothing leaves a residue of the old step
    tl.progress(progress)
  }

  useEffect(() => {
    // pin only on desktop; mobile uses the stacked fallback below
    if (!window.matchMedia('(min-width: 1024px)').matches) return
    // header nav jumps instantly; snap the playhead so no step residue lingers
    const onNavJump = () => {
      const s = triggerRef.current
      const t = tlRef.current
      if (!s || !t) return
      const p = Math.max(0, Math.min(1, (window.scrollY - s.start) / (s.end - s.start)))
      t.progress(p)
    }
    window.addEventListener('eum:nav-jump', onNavJump)
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${cards.length * 100}%`,
          pin: true,
          scrub: 0.3,
          anticipatePin: 1,
        },
      })
      triggerRef.current = tl.scrollTrigger as ScrollTrigger | null
      tlRef.current = tl

      cards.forEach((_, i) => {
        const pos = i
        // text: quick fade-out of the outgoing step, fade-in of the current one —
        // short durations keep the crossfade tight while scrolling fast
        textRefs.current.forEach((t, j) => {
          if (j !== i && t) tl.to(t, { opacity: 0, y: -24, duration: 0.18, ease: 'power1.in' }, pos)
        })
        tl.fromTo(
          textRefs.current[i],
          { opacity: 0, y: 48 },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          pos,
        )
        // photo: cross-fade / subtle zoom on the right
        tl.to(photoRefs.current[i], { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, pos)
        photoRefs.current.forEach((p, j) => {
          if (j !== i && p) tl.to(p, { opacity: 0, duration: 0.3, ease: 'power1.in' }, pos)
        })
        // horizontal dot indicator: only the current step's dot lights up
        dotRefs.current.forEach((d, j) => {
          if (d) tl.to(d, { backgroundColor: j === i ? DOT_ACTIVE : DOT_IDLE, duration: 0.3, ease: 'power2.out' }, pos)
        })
      })
    }, sectionRef)
    return () => {
      window.removeEventListener('eum:nav-jump', onNavJump)
      ctx.revert()
    }
  }, [cards.length])

  return (
    <div id={capabilities.id} className="scroll-mt-0">
      {/* ===== Desktop: pinned split screen ===== */}
      <section ref={sectionRef} className="relative hidden lg:block">
        {/* same max-w-7xl container width as the header / portfolio sections */}
        <div className="mx-auto flex h-screen max-w-7xl overflow-hidden px-5 lg:px-8">
          {/* left: text + index + dot progress */}
          <div className="relative flex w-1/2 flex-col justify-center">
            <div>
              <p className="font-display text-base font-semibold uppercase tracking-mega text-primary-700">
                {capabilities.eyebrow}
              </p>
              <h2 className="mt-6 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl xl:text-7xl">
                {capabilities.title}
              </h2>
              <p className="mt-6 max-w-prose text-lg leading-relaxed text-ink-600">
                {capabilities.subtitle}
              </p>
            </div>

            {/* step texts, stacked absolutely */}
            <div className="relative mt-10 h-56">
              {cards.map((card, i) => (
                <div
                  key={card.number}
                  ref={(el) => (textRefs.current[i] = el)}
                  className={`absolute inset-0 flex flex-col justify-center gap-4 ${
                    i === 0 ? 'opacity-100' : 'opacity-0'
                  }`}
                  style={{ willChange: 'opacity, transform' }}
                >
                  <span className="font-display text-7xl font-bold leading-none text-ink">
                    {card.number}
                  </span>
                  <h3 className="text-3xl font-bold tracking-tight text-ink">{card.title}</h3>
                  <p className="max-w-prose text-lg leading-relaxed text-ink-600">{card.description}</p>
                </div>
              ))}
            </div>

            {/* clickable dot progress, bottom of the left text block */}
            <div className="mt-12 flex items-center gap-3">
              {cards.map((card, i) => (
                <button
                  key={card.number}
                  type="button"
                  onClick={() => goToStep(i)}
                  aria-label={`Go to step ${card.number}`}
                  className="group/dot flex items-center"
                >
                  <span
                    ref={(el) => (dotRefs.current[i] = el)}
                    className="h-2.5 w-2.5 rounded-full transition-colors duration-300"
                    style={{ backgroundColor: i === 0 ? DOT_ACTIVE : DOT_IDLE, willChange: 'background-color' }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* right: full-bleed stacked photos, top/bottom 160px masked transparent so the sky shows through */}
          <div className="cap-photo-fade relative w-1/2">
            {cards.map((card, i) => (
              <div
                key={card.number}
                ref={(el) => (photoRefs.current[i] = el)}
                className={`absolute inset-0 ${i === 0 ? 'opacity-100' : 'opacity-0'}`}
                style={{ willChange: 'opacity, transform' }}
              >
                <SmartImage src={card.image} alt={card.title} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Mobile: horizontal carousel matching FEATURED PORTFOLIO (no pinning) ===== */}
      <section className="relative py-24 lg:hidden">
        <div className="mx-auto max-w-7xl px-5">
          <div className="border-b border-ink/15 pb-12">
            <p className="font-display text-base font-semibold uppercase tracking-mega text-primary-700">
              {capabilities.eyebrow}
            </p>
            <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-ink sm:text-6xl">
              {capabilities.title}
            </h2>
          </div>
          <p className="mt-8 max-w-prose text-base leading-relaxed text-ink-600 sm:text-lg">{capabilities.subtitle}</p>

          <div ref={carousel.viewportRef} className="group/carousel relative mt-12 overflow-hidden lg:mt-20">
            <div
              ref={carousel.trackRef}
              className="flex gap-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(-${carousel.shift}px)` }}
            >
              {cards.map((card, i) => (
                <article key={card.number} ref={i === 0 ? carousel.firstCardRef : undefined} className="pf-card group">
                  <div className="aspect-[4/3] overflow-hidden rounded bg-primary-200/50">
                    <SmartImage
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-6 font-display text-base font-bold uppercase tracking-mega text-ink">
                    {card.number}
                  </p>
                  <h3 className="mt-3 text-lg font-bold leading-snug text-ink sm:text-xl">{card.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-ink-600 sm:text-lg">{card.description}</p>
                </article>
              ))}
            </div>

            {/* edge hover zones over the image strip (same as portfolio) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
              <div className="relative w-full pb-[75%] sm:pb-[37.5%]">
                <EdgeArrow
                  dir="left"
                  onClick={carousel.prev}
                  disabled={carousel.atStart}
                  className="pointer-events-auto absolute left-4 top-1/2 -translate-y-1/2"
                />
                <EdgeArrow
                  dir="right"
                  onClick={carousel.next}
                  disabled={carousel.atEnd}
                  className="pointer-events-auto absolute right-4 top-1/2 -translate-y-1/2"
                />
              </div>
            </div>
          </div>

          <Dots index={carousel.index} maxIndex={carousel.maxIndex} onGoTo={carousel.goTo} />
        </div>
      </section>
    </div>
  )
}
