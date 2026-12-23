import Navbar from './components/Navbar'
import HeroSky from './components/HeroSky'
import CapabilitySlider from './components/CapabilitySlider'
import PortfolioSlider from './components/PortfolioSlider'
import UnderwaterFooter from './components/UnderwaterFooter'

/** Fixed sky backdrop: within-family blue gradient. */
function SkyBackdrop() {
  return (
    <div className="sky-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
  )
}

export default function App() {
  return (
    <div className="min-h-screen">
      <SkyBackdrop />
      <Navbar />
      {/* fixed veil behind the transparent header: masks scrolled content */}
      <div className="header-veil pointer-events-none fixed inset-x-0 top-0 z-40 hidden h-40 lg:block" />
      <main>
        <HeroSky />
        <CapabilitySlider />
        <PortfolioSlider />
      </main>
      {/* empty sky stretch so the page ends on sky before the sea footer */}
      <div className="h-[5vh]" aria-hidden="true" />
      <UnderwaterFooter />
    </div>
  )
}
