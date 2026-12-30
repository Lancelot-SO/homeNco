import { useCallback, useEffect, useState } from 'react'
import { loadCatalogue } from './brands/home-co/data/catalogue'

// Loads the catalogue from the database, then the storefront itself.
// The storefront's data modules read the catalogue as they load, so it has to be there first.
const loadStorefront = () => loadCatalogue().then(() => import('./Storefront.jsx'))

function StorefrontGate() {
  const [Storefront, setStorefront] = useState(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    loadStorefront().then(
      (module) => setStorefront(() => module.default),
      (error) => {
        console.error('Could not load the shop', error)
        setFailed(true)
      },
    )
  }, [])

  useEffect(load, [load])

  if (Storefront) return <Storefront />

  if (failed) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="text-[22px] font-semibold text-[#111]">We couldn’t load the shop</h1>
        <p className="max-w-[360px] text-[15px] leading-[1.5] text-[#6b6b6b]">Check your internet connection and try again.</p>
        <button
          type="button"
          onClick={() => {
            setFailed(false)
            load()
          }}
          className="rounded-full bg-brand px-6 py-3 text-[15px] font-semibold text-white"
        >
          Try again
        </button>
      </main>
    )
  }

  return (
    <main className="flex min-h-screen items-center justify-center" aria-busy="true">
      <span className="sr-only">Loading the shop</span>
      <span aria-hidden className="size-8 animate-spin rounded-full border-2 border-line border-t-brand" />
    </main>
  )
}

export default StorefrontGate
