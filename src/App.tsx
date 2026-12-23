import { siteContent } from './data/siteContent'

import UnderwaterFooter from './components/UnderwaterFooter'

/** Fixed sky backdrop: within-family blue gradient. */

function SkyBackdrop() {
  return (
    <div className="sky-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
  )
}

/** The sky area doubles as the header: brand logo centered in the space above the sea.
 *  PC: sea takes 3/5 of the screen, so the logo centers in the remaining top 2/5.
 *  Mobile: sea takes 2/5, so the logo centers in the top 3/5. */

function SkyHeader() {
  const { brand } = siteContent
  return (
    <main className="relative flex-1">
      <div className="absolute inset-0 flex items-center">
        {/* optical center: slightly below the geometric middle so the logo sits
            naturally above the moving wave line instead of dead-center */}
        <div className="mx-auto flex w-full max-w-7xl translate-y-10 items-center px-5 lg:translate-y-14 lg:px-8">
          <img
            src={brand.logoImageHeader ?? brand.logoImage}
            alt={`${brand.nameEn} ${brand.nameKo}`}
            className="h-[72px] w-auto"
          />
        </div>
      </div>
    </main>
  )
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkyBackdrop />
      <SkyHeader />
      <UnderwaterFooter />
    </div>
  )
}
