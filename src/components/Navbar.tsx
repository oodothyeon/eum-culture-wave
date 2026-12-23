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
      className="h-[72px] w-auto"
    />
  )
}

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 hidden lg:block">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 pt-4 lg:h-24 lg:px-8 lg:pt-5">
        <a href="#top" className="flex items-center" aria-label="Eum Culture">
          <LogoMark />
        </a>
      </nav>
    </header>
  )
}
