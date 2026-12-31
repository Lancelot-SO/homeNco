// What the admin's Content screens control on the shop: the homepage hero, the main menu and how the homepage
// is titled in search results. Read from Supabase once per visit. The designed wording below shows until the
// first answer arrives and whenever nothing is published; the last answer is kept in the browser, so a returning
// shopper sees the current content straight away.
import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../../shared/lib/supabase'
import { navLinks } from './home'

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
  seo: { title: 'HOME & CO. — Everything your home needs', description: '' },
}
// The shorter line phones show while the hero still carries the designed wording.
export const defaultHeroMobileText = 'Quality cookware, appliances and dining essentials, delivered across Ghana.'

const stored = () => {
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey))
    return value?.hero && Array.isArray(value.menu) ? value : null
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
  const [hero, menu, seo] = await Promise.all([
    // Only banners that are live right now are readable.
    supabase.from('banners').select('title, subtitle, cta_label, link, image_path').eq('store_id', 'home-co').eq('placement', 'hero').order('position').limit(1),
    supabase.from('nav_links').select('label, link').eq('store_id', 'home-co').eq('menu', 'main').eq('is_visible', true).order('position'),
    supabase.from('seo_settings').select('title, description').eq('store_id', 'home-co').maybeSingle(),
  ])
  if (hero.error || menu.error || seo.error) return
  const banner = hero.data[0]
  const next = {
    hero: banner?.title
      ? { title: banner.title, text: banner.subtitle || '', button: banner.cta_label || defaultContent.hero.button, link: banner.link || '/shop', image: banner.image_path ? fileUrl(banner.image_path) : null }
      : defaultContent.hero,
    // A link saved as '#categories' opens the shop menu instead of going to an address.
    menu: menu.data.length ? menu.data.map((row) => (row.link === '#categories' ? { label: row.label, to: '/shop', opensMenu: true } : { label: row.label, to: row.link })) : defaultContent.menu,
    seo: { title: seo.data?.title || defaultContent.seo.title, description: seo.data?.description || '' },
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

// { hero: { title, text, button, link, image }, menu: [{ label, to, opensMenu?, hasMenu? }], seo: { title, description } }
export function useSiteContent() {
  const value = useSyncExternalStore(subscribe, () => content)
  useEffect(() => {
    refresh()
  }, [])
  return value
}
