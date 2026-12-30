import { createContext, useContext, useEffect } from 'react'

// Lets the page tell the layout its title, so the phone top bar can show it (see MobileTopBar).
export const PageHeadingContext = createContext({ heading: null, setHeading: () => {} })

// Registers the page's title (and optional one-line subtitle) with the layout while the page is shown.
// Only plain strings are registered. Returns true when the layout is showing it.
export function usePageHeading(title, subtitle) {
  const { setHeading } = useContext(PageHeadingContext)
  const usable = typeof title === 'string'
  const line = typeof subtitle === 'string' ? subtitle : undefined
  useEffect(() => {
    if (!usable) return undefined
    setHeading({ title, subtitle: line })
    return () => setHeading(null)
  }, [setHeading, usable, title, line])
  return usable
}
