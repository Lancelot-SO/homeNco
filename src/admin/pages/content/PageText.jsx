import { useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { pageFields } from '../../../brands/home-co/data/pageText'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { card, focusRing } from '../../components/styles'
import { contentToday, shortDate } from '../../data/content'
import { publishContent, updateContent, useContent } from '../../data/contentStore'
import { useAdmin } from '../../session/admin'

const input = 'w-full resize-y rounded-[12px] border border-[#d2d0cc] bg-white px-[14px] py-2.5 text-[14px] leading-[1.5] text-[#1f1d1a] outline-none focus:border-brand'

// Every piece of wording on one of the shop's written pages, grouped as the page is laid out. Staff reword what
// they like and save; anything left as designed stays as designed. Sections, links and pictures are not edited here.
function PageTextEditor({ page, fields }) {
  const { user } = useAdmin()
  const { pages } = useContent()
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((field) => [field.key, page.text?.[field.key] ?? field.text])))
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const groups = useMemo(() => {
    const byGroup = new Map()
    fields.forEach((field) => byGroup.set(field.group, [...(byGroup.get(field.group) ?? []), field]))
    return [...byGroup]
  }, [fields])
  const changed = fields.filter((field) => values[field.key].trim() && values[field.key] !== field.text)

  const set = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
    setNotice('')
  }

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    // Only what differs from the design is kept; an emptied box goes back to the designed wording.
    const text = Object.fromEntries(changed.map((field) => [field.key, values[field.key].trim()]))
    setValues((current) => Object.fromEntries(fields.map((field) => [field.key, current[field.key].trim() ? current[field.key] : field.text])))
    updateContent({ pages: pages.map((entry) => (entry.id === page.id ? { ...entry, text, updated: shortDate(contentToday), by: user.name.split(' ')[0] } : entry)) })
    const { error } = await publishContent()
    setSaving(false)
    if (!error) setNotice(page.status === 'published' ? 'Saved. The shop shows the new wording.' : 'Saved. The shop shows it once the page is published.')
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={`${page.title}: wording`}
        actions={
          <>
            <Button variant="secondary" to="/admin/content/pages">
              Back to pages
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </>
        }
      >
        Reword any line on {page.path}. {changed.length ? `${changed.length} line${changed.length === 1 ? '' : 's'} changed from the original.` : 'Nothing is changed from the original yet.'}
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {groups.map(([group, groupFields]) => (
        <section key={group} aria-label={group} className={`${card} flex flex-col gap-4 p-6`}>
          <h2 className="text-[16px] font-semibold text-[#111]">{group}</h2>
          {groupFields.map((field) => {
            const edited = values[field.key] !== field.text
            return (
              <div key={field.key} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor={field.key} className="text-[12px] font-medium text-[#4a4a4a]">
                    {field.label}
                  </label>
                  {edited && (
                    <button type="button" onClick={() => set(field.key, field.text)} className={`rounded-[4px] text-[12px] font-medium text-[#5b5853] hover:underline ${focusRing}`}>
                      Use original
                    </button>
                  )}
                </div>
                <textarea id={field.key} rows={Math.min(8, Math.max(1, Math.ceil(values[field.key].length / 90)))} value={values[field.key]} onChange={(event) => set(field.key, event.target.value)} className={`${input} ${edited ? 'border-brand' : ''}`} />
              </div>
            )
          })}
        </section>
      ))}
    </form>
  )
}

function PageText() {
  const { id } = useParams()
  const { storeId } = useAdmin()
  const { pages } = useContent()
  const page = pages.find((entry) => entry.id === id)
  const fields = useMemo(() => (storeId === 'home-co' ? pageFields(id) : []), [storeId, id])
  if (!page || !fields.length)
    return (
      <PageHeader title="Nothing to edit here" actions={<Button to="/admin/content/pages">Back to pages</Button>}>
        This page’s wording can’t be edited from the admin yet.
      </PageHeader>
    )
  return <PageTextEditor key={id} page={page} fields={fields} />
}

export default PageText
