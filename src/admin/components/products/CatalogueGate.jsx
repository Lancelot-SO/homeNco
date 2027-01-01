import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useCatalogue } from '../../data/productsStore'

// Wraps the screens that work on the catalogue: nothing is shown until the products have been read
// (so no screen flashes "no products"), and a change that could not be saved is reported here.
function CatalogueGate() {
  const { loading, error, clearError } = useCatalogue()

  useEffect(() => {
    if (!error) return undefined
    const timer = window.setTimeout(clearError, 8000)
    return () => window.clearTimeout(timer)
  }, [error, clearError])

  return (
    <>
      {!loading && <Outlet />}
      {error && (
        <p role="alert" className="fixed bottom-5 left-1/2 z-[100] w-[min(92vw,460px)] -translate-x-1/2 rounded-[12px] bg-[#b42318] px-4 py-3 text-center text-[13px] font-medium text-white shadow-lg">
          {error}
        </p>
      )}
    </>
  )
}

export default CatalogueGate
