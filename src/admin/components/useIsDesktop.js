import { useSyncExternalStore } from 'react'

// Tailwind's `lg` breakpoint: the sidebar layout starts here; below it the admin uses the phone layout.
const query = '(min-width: 64rem)'

const subscribe = (onChange) => {
  const media = window.matchMedia(query)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// True on the desktop layout. For screens whose phone design is a different layout (cards instead of a
// table, say) rather than the same one reflowed; plain reflow should use `lg:` classes instead.
export function useIsDesktop() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
