import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { clearContentError, useContent } from '../../data/contentStore'

// Wraps the Content screens: nothing is shown until the chosen store's content has been read, and a change
// that could not be saved is reported here.
function ContentGate() {
  const { loading, error } = useContent()

  useEffect(() => {
    if (!error) return undefined
    const timer = window.setTimeout(clearContentError, 8000)
    return () => window.clearTimeout(timer)
  }, [error])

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

export default ContentGate
