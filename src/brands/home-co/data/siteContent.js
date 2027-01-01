// What the admin's Content screens control on the shop: the homepage's sections (which show, in what order and
// under what heading), its hero and offer banners, the announcement bar, the main menu and how the homepage is
// titled in search results. Read from Supabase once per visit. The designed wording below shows until the
// first answer arrives and whenever nothing is published; the last answer is kept in the browser, so a returning
// shopper sees the current content straight away.
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { navLinks } from './home'
import { offerImages } from './homeClassic'

const storageKey = 'home-co:site-content'
export const defaultContent = {
  hero: {
    title: 'Upgrade Your Kitchen, Love Your Home.',
    text: 'Quality cookware, appliances and dining essentials for every home and every cook, delivered across Ghana.',
    button: 'Shop Now',
    link: '/shop',
    image: null,
  },
  menu: navLinks,
  // The homepage top to bottom. `heading` is used by the sections that show one.
  sections: [
    { key: 'hero' },
    { key: 'categories' },
    { key: 'favourites', heading: 'Kitchen Favourites' },
    { key: 'offers' },
    { key: 'just-landed', heading: 'Just Landed' },
    { key: 'reviews', heading: 'Loved in Homes Across Ghana' },
    { key: 'why' },
  ],
  // Messages for the bar across the top of every page; none means no bar.
  announcements: [],
  // Offer banners; none means the designed bundle banner shows instead.
  offers: [],
  seo: { title: 'HOME & CO. — Everything your home needs', description: '' },
  // The sale the Deals page counts down to: { title, text, endsAt }, or none.
  sale: null,
}
// The shorter line phones show while the hero still carries the designed wording.
export const defaultHeroMobileText = 'Quality cookware, appliances and dining essentials, delivered across Ghana.'

const stored = () => {
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey))
    return value?.hero && Array.isArray(value.menu) && Array.isArray(value.sections) ? value : null
  } catch {
    return null
  }
}

let content = stored() ?? defaultContent
let asked = false
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const fileUrl = (path) => supabase.storage.from('content').getPublicUrl(path).data.publicUrl

async function refresh() {
  if (asked) return
  asked = true
  const [banners, menu, seo, sections, messages] = await Promise.all([
    // Only banners that are live right now, and only sections and messages that are switched on, are readable.
    supabase.from('banners').select('placement, title, subtitle, cta_label, link, image_path, ends_at, data').eq('store_id', 'home-co').order('position'),
    supabase.from('nav_links').select('label, link').eq('store_id', 'home-co').eq('menu', 'main').eq('is_visible', true).order('position'),
    supabase.from('seo_settings').select('title, description').eq('store_id', 'home-co').maybeSingle(),
    supabase.from('content_sections').select('key, data').eq('store_id', 'home-co').order('position'),
    supabase.from('announcements').select('message').eq('store_id', 'home-co').order('position'),
  ])
  if (banners.error || menu.error || seo.error || sections.error || messages.error) return
  const banner = banners.data.find((row) => row.placement === 'hero')
  const imageOf = (row) => (row.image_path ? fileUrl(row.image_path) : (offerImages[row.data?.asset] ?? null))
  const shown = sections.data.filter((row) => row.key !== 'announcement')
  // A live banner that sends shoppers to the deals and has an end date is the sale the Deals page counts down to.
  const sale = banners.data.find((row) => row.ends_at && (row.link ?? '').startsWith('/deals'))
  const next = {
    hero: banner?.title
      ? { title: banner.title, text: banner.subtitle || '', button: banner.cta_label || defaultContent.hero.button, link: banner.link || '/shop', image: banner.image_path ? fileUrl(banner.image_path) : null }
      : defaultContent.hero,
    // A link saved as '#categories' opens the shop menu instead of going to an address.
    menu: menu.data.length ? menu.data.map((row) => (row.link === '#categories' ? { label: row.label, to: '/shop', opensMenu: true } : { label: row.label, to: row.link })) : defaultContent.menu,
    // A store that has published its homepage shows exactly the sections that are switched on.
    sections: sections.data.length ? shown.map((row) => ({ key: row.key, ...(row.data?.heading ? { heading: row.data.heading } : {}) })) : defaultContent.sections,
    announcements: sections.data.some((row) => row.key === 'announcement') ? messages.data.map((row) => row.message) : [],
    offers: banners.data
      .filter((row) => row.placement !== 'hero' && row.title)
      .map((row) => ({ title: row.title, text: row.subtitle || '', button: row.cta_label || 'Shop now', link: row.link || '/shop', image: imageOf(row), large: Boolean(row.data?.large) })),
    seo: { title: seo.data?.title || defaultContent.seo.title, description: seo.data?.description || '' },
    sale: sale ? { title: sale.title, text: sale.subtitle || '', endsAt: sale.ends_at } : null,
  }
  if (JSON.stringify(next) === JSON.stringify(content)) return
  content = next
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(next))
  } catch {
    // Private browsing: the content is simply read again next time.
  }
  listeners.forEach((listener) => listener())
}

// { hero: { title, text, button, link, image }, menu: [{ label, to, opensMenu?, hasMenu? }], sections: [{ key, heading? }],
//   announcements: [text], offers: [{ title, text, button, link, image, large }], seo: { title, description } }
export function useSiteContent() {
  const value = useSyncExternalStore(subscribe, () => content)
  useEffect(() => {
    refresh()
  }, [])
  return value
}
