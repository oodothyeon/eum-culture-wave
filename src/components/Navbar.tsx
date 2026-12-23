import { useState } from 'react'
import { siteContent } from '../data/siteContent'

/** Actual brand logo image; falls back to an inline mark if the file is missing. */
function LogoMark() {
  const { brand } = siteContent
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <svg width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M17 13v19a9 9 0 0 0 9 9h6" stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round" className="text-primary-500" />
        <path d="M47 13v19a9 9 0 0 1-9 9h-6" stroke="currentColor" strokeWidth="8" fill="none" strokeLinecap="round" className="text-ink" />
      </svg>
    )
  }
  return (
    <img
      src={brand.logoImageHeader ?? brand.logoImage}
      alt={`${brand.nameEn} ${brand.nameKo}`}
      onError={() => setFailed(true)}
      className="h-12 w-auto"
    />
  )
}

export default function Navbar() {
  const { nav } = siteContent
  const [open, setOpen] = useState(false)

  // explicit smooth-scroll navigation: logo -> hero top, each link -> its section heading
  // (fixed 120px offset clears the header; capabilities lands inside the pin so slide 01 shows)
  const goTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    const el = document.querySelector(href)
    if (!el) return
    let top: number
    if (href === '#story') {
      top = 0
    } else if (href === '#capabilities') {
      top = el.getBoundingClientRect().top + window.scrollY + window.innerHeight * 0.45
    } else {
      const heading = el.querySelector('h1, h2, h3, p')
      top = (heading ?? el).getBoundingClientRect().top + window.scrollY - 120
    }
    // 'instant' — a smooth sweep across the pinned capabilities range would
    // flash its intermediate steps as a residue (잔상), even with behavior:'auto'
    // because of CSS scroll-behavior:smooth
    window.scrollTo({ top, behavior: 'instant' })
    // let the pinned capabilities section snap its timeline instantly too (no residue)
    window.dispatchEvent(new Event('eum:nav-jump'))
    // keep the URL clean — strip any hash after in-page navigation
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    setOpen(false)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden lg:block">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:h-24 lg:px-8">
        <a href="#story" onClick={(e) => goTo(e, '#story')} className="flex items-center">
          <LogoMark />
        </a>

        {/* Desktop links ??small uppercase editorial nav */}
        <div className="hidden items-center gap-10 lg:flex">
          {nav.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => goTo(e, link.href)}
              className="text-sm font-semibold uppercase tracking-mega text-ink-600 transition hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/70 ring-1 ring-ink/10 lg:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-ink">
            {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-ink/10 bg-primary-100/95 px-5 py-5 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {nav.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => goTo(e, link.href)}
                className="rounded px-3 py-3 text-sm font-semibold uppercase tracking-mega text-ink-600 transition hover:bg-white/60"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
