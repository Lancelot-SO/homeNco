// The site hosts several brands side by side. Each brand lives in its own folder
// under src/brands and is mounted at `path`.
export const brands = [
  { id: 'home-co', name: 'HOME & CO.', tagline: 'Kitchen & home', path: '/' },
  { id: 'nev-gray', name: 'Nev Gray', tagline: 'Women’s fashion', path: '/nev-gray' },
  { id: 'miss-keela', name: 'Miss Keela', tagline: 'Beauty', path: '/miss-keela' },
]

// Teaser entry shown in the store bar next to the brands.
export const upcoming = { name: 'New collection', tagline: 'Coming soon', path: '/coming-soon' }
