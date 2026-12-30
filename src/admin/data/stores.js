import dropIcon from '../assets/icons/drop-18.svg'
import hangerIcon from '../assets/icons/hanger-18.svg'
import potIcon from '../assets/icons/pot-white-18.svg'

// The stores one admin looks after. `iconOnDark` says which way the exported icon is drawn,
// so the menu can flip it when the store is (or is not) the selected one.
export const stores = [
  { id: 'home-co', name: 'HOME & CO.', mark: 'H', category: 'Kitchen & home', products: 128, icon: potIcon, iconOnDark: true, live: true, storefront: '/' },
  { id: 'nev-gray', name: 'Nev Gray', mark: 'N', category: 'Clothing', products: 120, icon: hangerIcon, iconOnDark: false, live: true, storefront: '/nev-gray' },
  { id: 'miss-keela', name: 'Miss Keela', mark: 'M', category: 'Beauty', products: 74, icon: dropIcon, iconOnDark: false, live: false, storefront: '/miss-keela' },
]

export const defaultStoreId = 'home-co'

export const storeById = (id) => stores.find((store) => store.id === id) ?? stores[0]
