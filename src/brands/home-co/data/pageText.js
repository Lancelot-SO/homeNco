// The wording of the shop's written pages (About, FAQs, Contact and the policies), which staff can reword in the
// admin (Content → Pages → Edit text). The pages are still built from the designed content in the data files;
// what staff changed is stored per page as { 'Part/path.to.text': 'new wording' } and written over that content
// here, in place, so every component that reads those files shows it. Structure (sections, links, pictures) is
// not editable: only the words are.
import { supabase } from '../../../shared/lib/supabase'
import { aboutClosing, aboutGallery, aboutHero, aboutStory, aboutWhy } from './about'
import { contactCopy, contactFaqs, contactHours, contactLocation, sentCopy } from './contact'
import { faqCategories, faqCopy, faqs } from './faqs'
import { deliveryPolicy, policyHelp, privacyPolicy, returnsPolicy, termsPolicy } from './policies'

// By the page's id in the admin's Pages list. Each part is one of the content objects the page is drawn from.
const pages = {
  about: { Hero: aboutHero, 'Our story': aboutStory, Gallery: aboutGallery, 'Why shop with us': aboutWhy, Closing: aboutClosing },
  help: { Page: faqCopy, Topics: faqCategories, Questions: faqs },
  delivery: { Page: deliveryPolicy, 'Help card': policyHelp },
  returns: { Page: returnsPolicy },
  privacy: { Page: privacyPolicy },
  terms: { Page: termsPolicy },
  contact: { Page: contactCopy, Hours: contactHours, Location: contactLocation, FAQs: contactFaqs, 'After sending': sentCopy },
}
export const editablePageIds = Object.keys(pages)

// Values that are not wording: addresses, pictures, identifiers and styling.
const skippedKeys = new Set(['id', 'slug', 'key', 'category', 'tone', 'type', 'tile', 'icon', 'image', 'mobileImage', 'photo', 'to', 'href'])
const isWording = (key, value) => typeof value === 'string' && value.trim().length > 1 && !skippedKeys.has(key) && !/^(\/|https?:|data:|blob:|mailto:|tel:)/.test(value)
const isBranch = (value) => Array.isArray(value) || (value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype)

// Calls visit(holder, key, path, ancestors) for every piece of wording under `node`.
const walk = (node, visit, path = [], ancestors = []) => {
  Object.keys(node).forEach((key) => {
    const value = node[key]
    if (isBranch(value)) walk(value, visit, [...path, key], [...ancestors, { node, key, value }])
    else if (isWording(key, value)) visit(node, key, [...path, key], ancestors)
  })
}

// The designed wording, read before anything is written over it: 'page' → Map('Part/path' → { text, group, label }).
const words = (label) => label.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (letter) => letter.toUpperCase()).toLowerCase().replace(/^./, (letter) => letter.toUpperCase())
const nameOf = (item, index) => [item.title, item.question, item.label, item.days].find((value) => typeof value === 'string') ?? `Item ${index + 1}`
const designed = Object.fromEntries(
  Object.entries(pages).map(([pageId, parts]) => {
    const fields = new Map()
    Object.entries(parts).forEach(([part, root]) =>
      walk(root, (holder, key, path, ancestors) => {
        // Grouped under the outermost list item it sits in (a section, a question), named by that item's title.
        const item = ancestors.find((ancestor) => Array.isArray(ancestor.node) && !Array.isArray(ancestor.value))
        const group = item ? `${part} · ${nameOf(item.value, Number(item.key))}` : part
        const named = path.findLast((segment) => !/^\d+$/.test(segment)) ?? 'text'
        const numbered = /^\d+$/.test(key) ? ` ${Number(key) + 1}` : ''
        fields.set(`${part}/${path.join('.')}`, { text: holder[key], group, label: `${words(named)}${numbered}` })
      }),
    )
    return [pageId, fields]
  }),
)

// [{ key, group, label, text }] for the admin's editor: every piece of wording on a page, as designed.
export const pageFields = (pageId) => [...(designed[pageId] ?? [])].map(([key, field]) => ({ key, ...field }))

const holderOf = (pageId, fieldKey) => {
  const [part, path] = [fieldKey.slice(0, fieldKey.indexOf('/')), fieldKey.slice(fieldKey.indexOf('/') + 1).split('.')]
  let node = pages[pageId]?.[part]
  for (const segment of path.slice(0, -1)) node = node?.[segment]
  return node ? [node, path.at(-1)] : null
}

// Puts every page back to its designed wording, then writes `changes` ({ pageId: { fieldKey: text } }) over it.
const apply = (changes) => {
  Object.entries(designed).forEach(([pageId, fields]) =>
    fields.forEach((field, fieldKey) => {
      const [holder, key] = holderOf(pageId, fieldKey)
      const changed = changes[pageId]?.[fieldKey]
      holder[key] = typeof changed === 'string' && changed.trim() ? changed : field.text
    }),
  )
}

const storageKey = 'home-co:page-text'
const stored = () => {
  try {
    const value = JSON.parse(window.localStorage.getItem(storageKey))
    return value && typeof value === 'object' ? value : {}
  } catch {
    return {}
  }
}

// A returning shopper sees the current wording straight away.
let current = JSON.stringify(stored())
apply(JSON.parse(current))
let version = 0
let asked = false
const listeners = new Set()

// Goes up each time fresh wording replaces what is on screen.
export const pageTextVersion = () => version
export const subscribePageText = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Reads the published pages' wording once per visit. Listeners hear about it only when something changed.
export async function refreshPageText() {
  if (asked) return
  asked = true
  const { data, error } = await supabase.from('pages').select('slug, body').eq('store_id', 'home-co').eq('status', 'published')
  if (error) return
  const changes = Object.fromEntries(data.filter((row) => row.body?.text && Object.keys(row.body.text).length).map((row) => [row.slug, row.body.text]))
  const next = JSON.stringify(changes)
  if (next === current) return
  current = next
  apply(changes)
  version += 1
  try {
    window.localStorage.setItem(storageKey, next)
  } catch {
    // Private browsing: the wording is simply read again next time.
  }
  listeners.forEach((listener) => listener())
}
