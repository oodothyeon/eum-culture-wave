import Navbar from './components/Navbar'

import UnderwaterFooter from './components/UnderwaterFooter'

/** Fixed sky backdrop: within-family blue gradient. */

function SkyBackdrop() {
  return (
    <div className="sky-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
  )
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <SkyBackdrop />
      <Navbar />
      {/* empty sky stretch: the page is just sky, the header logo and the sea with the whale */}
      <main className="flex-1" aria-hidden="true" />
      <UnderwaterFooter />
    </div>
  )
}
