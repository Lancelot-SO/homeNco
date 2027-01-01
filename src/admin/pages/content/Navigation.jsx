import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import editIcon from '../../assets/content/edit-16.svg'
import gripIcon from '../../assets/content/grip-muted-16.svg'
import eyeIcon from '../../assets/icons/eye-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import Toggle from '../../components/Toggle'
import SortableList from '../../components/content/SortableList'
import { card, focusRing, textLink } from '../../components/styles'
import { slug } from '../../data/content'
import { publishContent, updateContent, useContent } from '../../data/contentStore'
import { useAdmin } from '../../session/admin'

const panel = `${card} flex flex-col gap-4 p-6`
const row = 'flex items-center gap-3 rounded-[12px] border border-line bg-white px-[14px] py-2.5'

// Add or edit a main-menu link. `link` is null when adding.
function LinkModal({ link, onSave, onRemove, onClose }) {
  const [form, setForm] = useState({ label: link?.label ?? '', path: link?.path ?? '/' })
  const [errors, setErrors] = useState({})
  const [removing, setRemoving] = useState(false)
  const opensMenu = Boolean(link?.categories)

  const save = (event) => {
    event.preventDefault()
    const path = form.path.trim()
    const next = {
      label: form.label.trim() ? '' : 'Enter the link’s name',
      path: opensMenu || /^\/\S*$/.test(path) ? '' : 'Start the address with /, for example /deals',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onSave({ label: form.label.trim(), path: opensMenu ? '' : path })
  }

  if (removing)
    return (
      <Modal title={`Remove “${link.label}”?`} subtitle="Customers will no longer see it in the main menu once you publish." onClose={onClose}>
        <ModalActions>
          <Button variant="secondary" onClick={() => setRemoving(false)}>
            Keep link
          </Button>
          <Button variant="danger" onClick={onRemove}>
            Remove link
          </Button>
        </ModalActions>
      </Modal>
    )

  return (
    <Modal title={link ? 'Edit link' : 'Add link'} subtitle="Shown in the main menu at the top of every page." onClose={onClose}>
      <form onSubmit={save} noValidate className="flex flex-col gap-5">
        <Field label="Name" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} error={errors.label} />
        {opensMenu ? (
          <p className="text-[13px] text-[#4a4a4a]">This link opens the category menu ({link.categories} categories), so it has no address of its own.</p>
        ) : (
          <Field label="Address" autoCapitalize="none" spellCheck={false} value={form.path} onChange={(event) => setForm({ ...form, path: event.target.value })} error={errors.path} />
        )}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{link ? 'Save link' : 'Add link'}</Button>
        </ModalActions>
        {link && (
          <button type="button" onClick={() => setRemoving(true)} className={`self-center rounded-[4px] text-[13px] font-semibold text-[#b42318] hover:underline ${focusRing}`}>
            Remove from menu
          </button>
        )}
      </form>
    </Modal>
  )
}

function Navigation() {
  const { store } = useAdmin()
  const { announcements, menuLinks, unpublished } = useContent()
  const { hash } = useLocation()
  // `undefined` closed, `null` adding, otherwise the id of the link being edited.
  const [editing, setEditing] = useState(undefined)
  const [notice, setNotice] = useState('')
  const edited = menuLinks.find((link) => link.id === editing) ?? null

  // The Content tabs link straight to a card on this page.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const publish = async () => {
    if (!unpublished) return setNotice('Nothing new to publish.')
    setNotice('')
    const { error } = await publishContent()
    if (!error) setNotice('Announcement bar and menu published.')
  }

  const saveLink = (values) => {
    updateContent({ menuLinks: edited ? menuLinks.map((link) => (link.id === edited.id ? { ...link, ...values } : link)) : [...menuLinks, { id: `${slug(values.label)}-${menuLinks.length}`, ...values }] })
    setEditing(undefined)
  }

  return (
    <>
      <PageHeader
        title="Navigation & announcement bar"
        actions={
          <>
            <Button variant="secondary" icon={eyeIcon} href={store.storefront} target="_blank" rel="noreferrer">
              Preview
            </Button>
            <Button onClick={publish}>Publish</Button>
          </>
        }
      >
        What customers see at the top of every page.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <section aria-labelledby="admin-announcement-bar" className={panel}>
        <div className="flex flex-col gap-1">
          <h2 id="admin-announcement-bar" className="text-[16px] font-semibold text-[#111]">
            Announcement bar
          </h2>
          <p className="text-[13px] text-[#4a4a4a]">Rotates every 5 seconds</p>
        </div>
        <SortableList label="Announcement messages, in the order they rotate" icon={gripIcon} items={announcements} onReorder={(next) => updateContent({ announcements: next })} nameOf={(message) => message.text} className="flex flex-col gap-4" rowClassName={row}>
          {(message) => (
            <>
              <span className={`min-w-0 flex-1 text-[14px] font-medium ${message.on ? 'text-[#111]' : 'text-[#6b6b6b]'}`}>{message.text}</span>
              <Toggle
                checked={message.on}
                onChange={(on) => updateContent({ announcements: announcements.map((entry) => (entry.id === message.id ? { ...entry, on } : entry)) })}
                aria-label={`Show “${message.text}”`}
              />
            </>
          )}
        </SortableList>
      </section>
      <section id="main-menu" aria-labelledby="admin-main-menu" className={`${panel} scroll-mt-24`}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="admin-main-menu" className="text-[16px] font-semibold text-[#111]">
            Main menu
          </h2>
          <button type="button" onClick={() => setEditing(null)} className={`${textLink} text-[13px]`}>
            + Add link
          </button>
        </div>
        <SortableList label="Main menu links, left to right" icon={gripIcon} items={menuLinks} onReorder={(next) => updateContent({ menuLinks: next })} nameOf={(link) => link.label} className="flex flex-col gap-4" rowClassName={row}>
          {(link) => (
            <>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[14px] font-semibold text-[#111]">{link.label}</span>
                <span className="truncate text-[12px] text-[#6b6b6b]">{link.categories ? 'Opens the category menu' : link.path}</span>
              </div>
              {link.categories && (
                <StatusPill tone="neutral" className="!rounded-[10px]">
                  {link.categories} categories
                </StatusPill>
              )}
              <button type="button" onClick={() => setEditing(link.id)} aria-label={`Edit link: ${link.label}`} className={`shrink-0 rounded-[4px] ${focusRing}`}>
                <img src={editIcon} alt="" />
              </button>
            </>
          )}
        </SortableList>
      </section>
      {editing !== undefined && (
        <LinkModal
          link={edited}
          onClose={() => setEditing(undefined)}
          onSave={saveLink}
          onRemove={() => {
            updateContent({ menuLinks: menuLinks.filter((link) => link.id !== edited.id) })
            setEditing(undefined)
          }}
        />
      )}
    </>
  )
}

export default Navigation
