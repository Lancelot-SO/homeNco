import { useEffect, useSyncExternalStore } from 'react'
import { supabase } from '../../shared/lib/supabase'
import { useAdmin } from '../session/admin'
import { announcements, bannerAssets, banners, contentToday, menuLinks, pages, sections, seo, shortDate } from './content'

// What the Content screens edit for the chosen store, read from and saved to Supabase. It is kept outside React so
// an edit on one screen (say a banner) shows on the others. Edits are held here as "unpublished" until
// publishContent() writes everything to the database and reads it back. A store that has never published
// anything starts from the designed content in data/content.js (HOME & CO.) or a bare homepage (the others).
//
// On top of the shapes in data/content.js: stored banners, pages, announcements and menu links carry `uuid`
// (their row), and a banner carries `imagePath` (its picture in the `content` bucket).

const bare = {
  sections: [
    { id: 'announcement', name: 'Announcement bar', on: true, editor: 'announcement' },
    { id: 'hero', name: 'Hero', on: true, editor: 'hero' },
    { id: 'offers', name: 'Offers and collections', on: true, editor: 'offers' },
  ],
  banners: [{ id: 'hero', place: 'hero', name: 'Homepage hero', title: '', text: '', button: 'Shop now', link: '/shop', image: null, schedule: { mode: 'now', start: contentToday, end: contentToday }, history: [] }],
  announcements: [{ id: 'welcome', text: '', on: false }],
  menuLinks: [],
  pages: [],
  seo: { title: '', description: '' },
}
const designed = { sections, banners, announcements, menuLinks, pages, seo: { title: seo.title, description: seo.description } }
const defaultsFor = (storeId) => (storeId === 'home-co' ? designed : bare)

let state = { status: 'idle', storeId: null, ...bare, media: [], unpublished: false, error: '' }
const listeners = new Set()
// Pictures chosen in this tab that are not uploaded yet: their preview address → the file.
const pendingFiles = new Map()

const setState = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getState = () => state

const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value ?? '')
const fileUrl = (path) => supabase.storage.from('content').getPublicUrl(path).data.publicUrl
const isoDay = (value) => {
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
const byPosition = (rows) => [...rows].sort((a, b) => a.position - b.position)
// How many top-level categories the store has, for the menu link that opens them.
let categoryCount = 0

/* ---------- Reading ---------- */

// The stored sections the shop can still show, then any it has gained since they were last published.
const knownSections = (stored, known) => [...stored.filter((section) => known.some((entry) => entry.id === section.id)), ...known.filter((entry) => !stored.some((section) => section.id === entry.id))]

const toBanner = (row) => {
  const data = row.data ?? {}
  const scheduled = Boolean(row.starts_at && row.ends_at)
  return {
    id: row.placement === 'hero' ? 'hero' : (data.slug ?? row.id),
    uuid: row.id,
    place: row.placement === 'hero' ? 'hero' : 'offers',
    name: data.name ?? row.title,
    title: row.title,
    text: row.subtitle,
    button: row.cta_label ?? '',
    ...(data.secondary ? { secondary: data.secondary } : {}),
    link: row.link ?? '/shop',
    ...(data.large ? { large: true } : {}),
    image: row.image_path ? fileUrl(row.image_path) : (bannerAssets[data.asset] ?? null),
    imagePath: row.image_path ?? undefined,
    asset: data.asset,
    schedule: scheduled ? { mode: 'schedule', start: isoDay(row.starts_at), end: isoDay(row.ends_at) } : { mode: 'now', start: data.start ?? contentToday, end: data.end ?? contentToday },
    history: data.history ?? [],
  }
}

async function load(storeId) {
  // Reading the same store again (after a publish) keeps the screens up, so their confirmations stay.
  setState({ status: state.storeId === storeId && state.status === 'ready' ? 'ready' : 'loading', storeId, error: '' })
  const of = (table) => supabase.from(table).select('*').eq('store_id', storeId)
  const [sectionRows, bannerRows, messageRows, linkRows, pageRows, seoRow, mediaRows, categoryRows] = await Promise.all([
    of('content_sections'),
    of('banners'),
    of('announcements'),
    of('nav_links').eq('menu', 'main'),
    of('pages').order('title'),
    supabase.from('seo_settings').select('*').eq('store_id', storeId).maybeSingle(),
    supabase.from('media').select('*').or(`store_id.eq.${storeId},store_id.is.null`).order('created_at', { ascending: false }),
    supabase.from('categories').select('id', { count: 'exact', head: true }).eq('store_id', storeId).is('parent_id', null),
  ])
  // Staff may have switched store while this was being read.
  if (state.storeId !== storeId) return
  const failed = [sectionRows, bannerRows, messageRows, linkRows, pageRows, seoRow, mediaRows].find((result) => result.error)
  if (failed) {
    console.error('Could not load content', failed.error)
    return setState({ status: 'ready', ...defaultsFor(storeId), media: [], unpublished: false, error: 'The store’s content couldn’t be loaded. Check your connection and reload the page.' })
  }
  categoryCount = categoryRows.count ?? 0
  const defaults = defaultsFor(storeId)
  setState({
    status: 'ready',
    unpublished: false,
    sections: sectionRows.data.length ? knownSections(byPosition(sectionRows.data).map((row) => ({ id: row.key, name: row.title, on: row.is_visible, ...(row.data ?? {}) })), defaults.sections) : defaults.sections,
    banners: bannerRows.data.length ? byPosition(bannerRows.data).map(toBanner) : defaults.banners,
    announcements: messageRows.data.length ? byPosition(messageRows.data).map((row) => ({ id: row.id, uuid: row.id, text: row.message, on: row.is_visible })) : defaults.announcements,
    menuLinks: linkRows.data.length
      ? byPosition(linkRows.data).map((row) => ({ id: row.id, uuid: row.id, label: row.label, path: row.link === '#categories' ? '' : row.link, ...(row.link === '#categories' ? { categories: categoryCount || 1 } : {}) }))
      : defaults.menuLinks.map((link) => (link.categories ? { ...link, categories: categoryCount || link.categories } : link)),
    pages: pageRows.data.length
      ? pageRows.data.map((row) => ({ id: row.slug, uuid: row.id, title: row.title, summary: row.body?.summary ?? '', path: row.body?.path ?? `/${row.slug}`, store: row.body?.store ?? 'All stores', updated: shortDate(isoDay(row.updated_at)), by: row.body?.by ?? '', status: row.status, text: row.body?.text ?? {} }))
      : defaults.pages,
    // Every store has a row from the start; one that was never filled in still shows the designed wording.
    seo: seoRow.data?.title || seoRow.data?.description ? { title: seoRow.data.title, description: seoRow.data.description } : defaults.seo,
    media: mediaRows.data.map((row) => ({ id: row.id, path: row.path, name: row.name, bytes: Number(row.size_bytes) || 0, url: fileUrl(row.path) })),
  })
}

/* ---------- Saving ---------- */

const failedWith = (error) => {
  console.error('Could not save content', error)
  setState({ error: 'That change couldn’t be saved. Check your connection and try again.' })
  return { error }
}
const safeName = (name) => name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '') || 'file'

// Puts a picture in the `content` bucket and lists it in the media library. Resolves to { path } or { error }.
async function uploadFile(file, storeId) {
  const path = `${storeId}/${Date.now()}-${safeName(file.name)}`
  const stored = await supabase.storage.from('content').upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  if (stored.error) return { error: stored.error }
  const { data: session } = await supabase.auth.getUser()
  const listed = await supabase.from('media').insert({ store_id: storeId, path, name: file.name, size_bytes: file.size, uploaded_by: session.user?.id ?? null })
  if (listed.error) return { error: listed.error }
  return { path }
}

// Removes the rows of a store that are no longer in `keep` (matched on `column`).
const prune = (query, column, keep) => (keep.length ? query.not(column, 'in', `(${keep.map((value) => `"${value}"`).join(',')})`) : query)

const bannerRow = (banner, storeId, position, imagePath) => {
  const scheduled = banner.schedule.mode === 'schedule'
  const today = isoDay(new Date())
  return {
    id: banner.uuid,
    store_id: storeId,
    placement: banner.place === 'hero' ? 'hero' : 'offer',
    title: banner.title,
    subtitle: banner.text ?? '',
    cta_label: banner.button || null,
    link: banner.link || null,
    image_path: imagePath ?? null,
    status: !scheduled ? 'live' : today < banner.schedule.start ? 'scheduled' : today > banner.schedule.end ? 'ended' : 'live',
    // Scheduled banners go live with the morning's first deliveries and stay up through their last day.
    starts_at: scheduled ? new Date(`${banner.schedule.start}T06:00:00`).toISOString() : null,
    ends_at: scheduled ? new Date(`${banner.schedule.end}T23:59:59`).toISOString() : null,
    position,
    data: {
      slug: banner.place === 'hero' ? undefined : banner.id,
      name: banner.name,
      large: banner.large || undefined,
      secondary: banner.secondary,
      asset: imagePath ? undefined : banner.asset,
      start: banner.schedule.start,
      end: banner.schedule.end,
      history: banner.history.slice(0, 10),
    },
  }
}

// Remembers the file behind a picture chosen in the banner editor, so publishing can upload it.
export const rememberFile = (previewUrl, file) => pendingFiles.set(previewUrl, file)

// Shallow-merges `patch` (or what `patch(state)` returns). Edits count as unpublished until `publishContent()`.
export const updateContent = (patch) => setState({ unpublished: true, error: '', ...(typeof patch === 'function' ? patch(state) : patch) })

// Writes everything to the database and reads it back. Resolves to { error? }.
export async function publishContent() {
  const storeId = state.storeId
  const { sections: sectionList, banners: bannerList, announcements: messages, menuLinks: links, pages: pageList } = state
  const withIds = (list) => list.map((entry) => ({ ...entry, uuid: isUuid(entry.uuid) ? entry.uuid : crypto.randomUUID() }))

  // Pictures first, so a banner never points at a file that is not there.
  const bannerRows = []
  for (const [position, banner] of withIds(bannerList).entries()) {
    let path = banner.imagePath
    const file = pendingFiles.get(banner.image)
    if (file) {
      const uploaded = await uploadFile(file, storeId)
      if (uploaded.error) return failedWith(uploaded.error)
      pendingFiles.delete(banner.image)
      path = uploaded.path
    } else if (!banner.image) path = undefined
    bannerRows.push(bannerRow(banner, storeId, position, path))
  }
  const messageRows = withIds(messages)
    .filter((message) => message.text.trim())
    .map((message, position) => ({ id: message.uuid, store_id: storeId, message: message.text.trim(), is_visible: message.on, position }))
  const linkRows = withIds(links).map((link, position) => ({ id: link.uuid, store_id: storeId, menu: 'main', label: link.label, link: link.categories ? '#categories' : link.path, is_visible: true, position }))
  const sectionRows = sectionList.map(({ id, name, on, ...data }, position) => ({ store_id: storeId, key: id, title: name, is_visible: on, position, data }))
  const pageRows = pageList.map((page) => ({ store_id: storeId, slug: page.id, title: page.title, status: page.status, body: { summary: page.summary, path: page.path, store: page.store, by: page.by, text: page.text ?? {} } }))

  const mine = (table) => supabase.from(table).delete().eq('store_id', storeId)
  const steps = [
    () => supabase.from('content_sections').upsert(sectionRows, { onConflict: 'store_id,key' }),
    () => prune(mine('content_sections'), 'key', sectionRows.map((row) => row.key)),
    () => supabase.from('banners').upsert(bannerRows),
    () => prune(mine('banners'), 'id', bannerRows.map((row) => row.id)),
    () => (messageRows.length ? supabase.from('announcements').upsert(messageRows) : { error: null }),
    () => prune(mine('announcements'), 'id', messageRows.map((row) => row.id)),
    () => (linkRows.length ? supabase.from('nav_links').upsert(linkRows) : { error: null }),
    () => prune(mine('nav_links').eq('menu', 'main'), 'id', linkRows.map((row) => row.id)),
    () => (pageRows.length ? supabase.from('pages').upsert(pageRows, { onConflict: 'store_id,slug' }) : { error: null }),
    () => prune(mine('pages'), 'slug', pageRows.map((row) => row.slug)),
  ]
  for (const step of steps) {
    const { error } = await step()
    if (error) return failedWith(error)
  }
  await load(storeId)
  return {}
}

// Saves how the store appears in search results and shared links. Resolves to { error? }.
export async function saveSeo(values) {
  const { error } = await supabase.from('seo_settings').upsert({ store_id: state.storeId, title: values.title, description: values.description })
  if (error) return failedWith(error)
  setState({ seo: values })
  return {}
}

// Adds pictures to the media library. Resolves to { added } (how many were stored) or { error }.
export async function uploadMedia(files) {
  const storeId = state.storeId
  let added = 0
  for (const file of files) {
    const { error } = await uploadFile(file, storeId)
    if (error) {
      failedWith(error)
      break
    }
    added += 1
  }
  const unpublished = state.unpublished
  const { data } = await supabase.from('media').select('*').or(`store_id.eq.${storeId},store_id.is.null`).order('created_at', { ascending: false })
  if (data) setState({ media: data.map((row) => ({ id: row.id, path: row.path, name: row.name, bytes: Number(row.size_bytes) || 0, url: fileUrl(row.path) })), unpublished })
  return added ? { added } : { error: true }
}

// Deletes an uploaded picture from the library and from storage. Resolves to { error? }.
export async function deleteMedia(file) {
  const removed = await supabase.storage.from('content').remove([file.path])
  if (removed.error) return failedWith(removed.error)
  const { error } = await supabase.from('media').delete().eq('id', file.id)
  if (error) return failedWith(error)
  setState({ media: state.media.filter((entry) => entry.id !== file.id) })
  return {}
}

export const clearContentError = () => setState({ error: '' })

// { sections, banners, announcements, menuLinks, pages, seo, media, unpublished, loading, error } for the chosen
// store; shapes are in data/content.js.
export const useContent = () => {
  const { storeId } = useAdmin()
  const snapshot = useSyncExternalStore(subscribe, getState)
  useEffect(() => {
    if (state.storeId !== storeId) load(storeId)
  }, [storeId])
  return { ...snapshot, loading: snapshot.status !== 'ready' || snapshot.storeId !== storeId }
}
