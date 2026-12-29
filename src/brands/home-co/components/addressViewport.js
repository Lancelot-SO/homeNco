import { useSyncExternalStore } from 'react'

const query = '(min-width: 1024px)'

const subscribe = (onChange) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// True from Tailwind's `lg` breakpoint. The address form is a modal over the address list on desktop
// and a page of its own on mobile, so the two cannot share one DOM.
export const useIsDesktop = () => useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
