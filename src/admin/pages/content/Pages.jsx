import { useState } from 'react'
import plusIcon from '../../assets/content/plus-white-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import { card } from '../../components/styles'
import { contentToday, pageStatuses, pageStores, shortDate, slug } from '../../data/content'
import { editablePageIds } from '../../../brands/home-co/data/pageText'
import { publishContent, updateContent, useContent } from '../../data/contentStore'
import { useAdmin } from '../../session/admin'

const headCell = 'py-3 pr-4 text-left text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'
const cell = 'py-[14px] pr-4 text-[14px] text-[#111]'
const statusOptions = Object.entries(pageStatuses).map(([value, status]) => ({ value, label: status.label }))

// Add or edit a storefront page's listing. `page` is null when adding.
function PageModal({ page, pages, onSave, onClose }) {
  const [form, setForm] = useState({ title: page?.title ?? '', summary: page?.summary ?? '', path: page?.path ?? '/', store: page?.store ?? pageStores[0], status: page?.status ?? 'draft' })
  const [errors, setErrors] = useState({})
  const set = (field) => (eventOrValue) => setForm((current) => ({ ...current, [field]: eventOrValue?.target ? eventOrValue.target.value : eventOrValue }))

  const save = (event) => {
    event.preventDefault()
    const path = form.path.trim()
    const next = {
      title: form.title.trim() ? '' : 'Enter the page’s title',
      path: !/^\/[\w-]+(\/[\w-]+)*$/.test(path) ? 'Use an address such as /about (letters, numbers and dashes)' : pages.some((entry) => entry.path === path && entry.id !== page?.id) ? 'Another page already uses this address' : '',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onSave({ ...form, title: form.title.trim(), summary: form.summary.trim(), path })
  }

  return (
    <Modal title={page ? `Edit page · ${page.title}` : 'New page'} subtitle={page ? 'Changes show on the store as soon as the page is published.' : 'Starts as a draft until you publish it.'} onClose={onClose} width="max-w-[540px]">
      <form onSubmit={save} noValidate className="flex flex-col gap-5">
        <Field label="Title" value={form.title} onChange={set('title')} error={errors.title} />
        <Field label="Summary" value={form.summary} onChange={set('summary')} />
        <Field label="Address" autoCapitalize="none" spellCheck={false} value={form.path} onChange={set('path')} error={errors.path} />
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Store" className="flex-1" value={form.store} onChange={set('store')} options={pageStores} />
          <SelectField label="Status" className="flex-1" value={form.status} onChange={set('status')} options={statusOptions} />
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{page ? 'Save page' : 'Create page'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function Pages() {
  const { user, storeId } = useAdmin()
  const { pages } = useContent()
  // `undefined` closed, `null` a new page, otherwise the id of the page being edited.
  const [editing, setEditing] = useState(undefined)
  const [notice, setNotice] = useState('')
  const edited = pages.find((page) => page.id === editing) ?? null

  const save = async (values) => {
    const stamp = { updated: shortDate(contentToday), by: user.name.split(' ')[0] }
    updateContent({ pages: edited ? pages.map((page) => (page.id === edited.id ? { ...page, ...values, ...stamp } : page)) : [...pages, { id: `${slug(values.path)}-${pages.length}`, ...values, ...stamp }] })
    setEditing(undefined)
    setNotice('')
    if (!(await publishContent()).error) setNotice(edited ? `“${values.title}” saved.` : `“${values.title}” created.`)
  }

  return (
    <>
      <PageHeader
        title="Pages"
        actions={
          <Button icon={plusIcon} onClick={() => setEditing(null)}>
            New page
          </Button>
        }
      >
        Edit About, FAQs, delivery and policy pages without a developer.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[970px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[256px]" />
              <col className="w-[156px]" />
              <col className="w-[166px]" />
              <col className="w-[136px]" />
              <col className="w-[190px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${headCell} pl-5`}>Page</th>
                <th scope="col" className={headCell}>Address</th>
                <th scope="col" className={headCell}>Store</th>
                <th scope="col" className={headCell}>Updated</th>
                <th scope="col" className={headCell}>Status</th>
                <th scope="col" className="py-3 pr-5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => {
                const status = pageStatuses[page.status]
                return (
                  // The Edit button covers the whole row, as the design makes the row the way in.
                  <tr key={page.id} className="relative border-t border-line transition-colors hover:bg-[#fbfaf9]">
                    <td className="py-[14px] pr-4 pl-5">
                      <div className="flex flex-col gap-0.5">
                        <span className="truncate text-[14px] font-semibold text-[#111]">{page.title}</span>
                        {page.summary && <span className="truncate text-[12px] text-[#6b6b6b]">{page.summary}</span>}
                      </div>
                    </td>
                    <td className={`${cell} truncate`}>{page.path}</td>
                    <td className={`${cell} truncate`}>{page.store}</td>
                    <td className="py-[14px] pr-4">
                      {page.updated ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[14px] text-[#111]">{page.updated}</span>
                          <span className="truncate text-[12px] text-[#6b6b6b]">{page.by}</span>
                        </div>
                      ) : (
                        <span className="text-[14px] text-[#111]">
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">Never</span>
                        </span>
                      )}
                    </td>
                    <td className="py-[14px] pr-4">
                      <StatusPill tone={status.tone} className="!rounded-[10px]">
                        {status.label}
                      </StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">
                      <div className="flex items-center justify-end gap-2">
                        {/* The words on the page; only the shop's designed pages have any to edit. */}
                        {storeId === 'home-co' && editablePageIds.includes(page.id) && (
                          <Button variant="secondary" size="xs" className="relative z-10 !text-[13px]" to={`/admin/content/pages/${page.id}/text`} aria-label={`Edit the wording of ${page.title}`}>
                            Edit text
                          </Button>
                        )}
                        <Button variant="secondary" size="xs" className="!text-[13px] after:absolute after:inset-0" onClick={() => setEditing(page.id)} aria-label={`Edit page: ${page.title}`}>
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      {editing !== undefined && <PageModal page={edited} pages={pages} onSave={save} onClose={() => setEditing(undefined)} />}
    </>
  )
}

export default Pages
