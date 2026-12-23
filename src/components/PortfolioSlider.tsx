import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { siteContent } from '../data/siteContent'
import { useCarousel } from '../hooks/useCarousel'
import SmartImage from './SmartImage'
import { Dots, EdgeArrow } from './SliderControls'

gsap.registerPlugin(ScrollTrigger)

/** Line icons for the contact strip (stroke = currentColor). */
function ContactIcon({ name }: { name: string }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  } as const
  if (name === 'email') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    )
  }
  if (name === 'phone') {
    return (
      <svg {...common}>
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

export default function PortfolioSlider() {
  const { portfolio, contact } = siteContent
  const items = portfolio.items

  const sectionRef = useRef<HTMLElement>(null)
  const carousel = useCarousel(items.length)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.pf-reveal', {
        y: 44,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: sectionRef.current, start: 'top 78%' },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section id={portfolio.id} ref={sectionRef} className="relative scroll-mt-24 py-24 lg:py-56">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        {/* Header */}
        <div className="pf-reveal border-b border-ink/15 pb-12">
          <p className="font-display text-base uppercase tracking-mega text-primary-700 font-semibold">{portfolio.eyebrow}</p>
          <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl">
            {portfolio.title}
          </h2>
        </div>

        <p className="pf-reveal mt-8 max-w-prose text-base leading-relaxed text-ink-600 sm:text-xl">
          {portfolio.subtitle}
        </p>

        {/* Frameless gallery ??uniform 4:3 photo slots, edge hover arrows, no header controls */}
        <div ref={carousel.viewportRef} className="pf-reveal group/carousel relative mt-12 overflow-hidden lg:mt-20">
          <div
            ref={carousel.trackRef}
            className="flex gap-8 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `translateX(-${carousel.shift}px)` }}
          >
            {items.map((item, i) => (
              <article key={item.title} ref={i === 0 ? carousel.firstCardRef : undefined} className="pf-card group">
                <div className="aspect-[4/3] overflow-hidden rounded bg-primary-200/50">
                  <SmartImage
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <p className="mt-6 text-base font-bold uppercase tracking-mega text-primary-700">
                  {item.category}
                </p>
                <h3 className="mt-3 text-lg font-bold leading-snug text-ink sm:text-xl">
                  {item.title}
                </h3>
              </article>
            ))}
          </div>

          {/* edge hover zones over the image strip: padding-bottom % of viewport width = 4:3 image height */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
            <div className="relative w-full pb-[75%] sm:pb-[37.5%] lg:pb-[25%]">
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

        {/* Dots */}
        <div className="pf-reveal">
          <Dots index={carousel.index} maxIndex={carousel.maxIndex} onGoTo={carousel.goTo} />
        </div>

        
        {/* Contact strip (nav anchor) */}
        <div id={contact.id} className="pf-reveal mt-48 scroll-mt-32 pb-16 lg:mt-36 lg:pb-24">
          <p className="font-display text-base uppercase tracking-mega text-primary-700 font-semibold">{contact.eyebrow}</p>
          <h3 className="mt-6 font-display text-3xl font-bold tracking-tight text-ink sm:text-6xl">
            {contact.title}
          </h3>
          <div className="mt-10 grid gap-10 sm:mt-16 sm:grid-cols-[1fr_1fr_1.35fr] sm:gap-10">
            {contact.items.map((item) => (
              <div key={item.label} className="flex items-center gap-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-primary-700 ring-1 ring-ink/15">
                  <ContactIcon name={item.icon} />
                </span>
                <div>
                  <p className="font-display text-base font-semibold uppercase tracking-mega text-primary-700">
                    {item.label}
                  </p>
                  <p className="mt-2 text-lg font-semibold leading-snug text-ink">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
