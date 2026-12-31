import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useCustomers } from '../../data/customersStore'

// Wraps the Customers screens: nothing is shown until the customers have been read, they are read again each
// time staff come back to these screens, and a change that could not be saved is reported here.
function CustomersGate() {
  const { loading, error, refresh, clearError } = useCustomers()

  useEffect(() => {
    // The first visit is already reading them (see useCustomers).
    if (!loading) refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

export default CustomersGate
