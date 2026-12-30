import { useSyncExternalStore } from 'react'
import { announcements, banners, menuLinks, pages, sections } from './content'

// What the Content screens edit, kept outside React so an edit on one screen (say a banner) shows on the
// others. A local mock: it lasts until the page is reloaded.
let state = { sections, banners, announcements, menuLinks, pages, unpublished: false }
const listeners = new Set()

const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Shallow-merges `patch` (or what `patch(state)` returns). Edits count as unpublished until `publishContent()`.
export const updateContent = (patch) => {
  state = { ...state, unpublished: true, ...(typeof patch === 'function' ? patch(state) : patch) }
  listeners.forEach((listener) => listener())
}

export const publishContent = () => updateContent({ unpublished: false })

// { sections, banners, announcements, menuLinks, pages, unpublished }; shapes are in data/content.js.
export const useContent = () => useSyncExternalStore(subscribe, () => state)
