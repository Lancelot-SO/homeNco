import { useState } from 'react'
import Button from '../../components/Button'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import Toggle from '../../components/Toggle'
import { card } from '../../components/styles'
import { seo, seoServices } from '../../data/content'
import { useAdmin } from '../../session/admin'

const panel = `${card} flex flex-col gap-4 p-6`
const panelTitle = 'text-[16px] font-semibold text-[#111]'

// "58 of 60 characters", red once the text is longer than search engines show.
function Count({ id, length, limit }) {
  return (
    <p id={id} className={`text-[12px] ${length > limit ? 'font-medium text-[#b42318]' : 'text-[#027a48]'}`}>
      {length} of {limit} characters
    </p>
  )
}

function Seo() {
  const { store } = useAdmin()
  const [form, setForm] = useState({ title: seo.title, description: seo.description })
  const [services, setServices] = useState(() => Object.fromEntries(seoServices.map((service) => [service.id, service.on])))
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  const edit = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value })
    setSaved(false)
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const save = (event) => {
    event.preventDefault()
    const title = form.title.trim()
    const description = form.description.trim()
    const next = {
      title: !title ? 'Enter a page title' : title.length > seo.titleLimit ? `Keep the title to ${seo.titleLimit} characters or Google will cut it off` : '',
      description: !description ? 'Enter a description' : description.length > seo.descriptionLimit ? `Keep the description to ${seo.descriptionLimit} characters` : '',
    }
    setErrors(next)
    setSaved(!Object.values(next).some(Boolean))
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-6">
      <PageHeader title="Search & social" actions={<Button type="submit">Save</Button>}>
        How {store.name} appears on Google, WhatsApp and Instagram links.
      </PageHeader>
      {saved && (
        <p role="status" className="-mt-3 text-[13px] font-medium text-[#027a48]">
          Search and social settings saved.
        </p>
      )}
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <section aria-labelledby="admin-seo-homepage" className={`${panel} w-full min-w-0 flex-1`}>
          <h2 id="admin-seo-homepage" className={panelTitle}>
            Homepage
          </h2>
          <Field label="Page title" inputClassName="rounded-[12px]" value={form.title} onChange={edit('title')} error={errors.title} aria-describedby="admin-seo-title-count" />
          <Count id="admin-seo-title-count" length={form.title.trim().length} limit={seo.titleLimit} />
          <Field label="Description" inputClassName="rounded-[12px]" value={form.description} onChange={edit('description')} error={errors.description} aria-describedby="admin-seo-description-count" />
          <Count id="admin-seo-description-count" length={form.description.trim().length} limit={seo.descriptionLimit} />
          <ul className="flex flex-col">
            {seoServices.map((service) => (
              <li key={service.id} className="flex items-center gap-4 border-t border-line py-[14px]">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-[#111]">{service.name}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{services[service.id] ? service.detail : 'Switched off'}</span>
                </div>
                <Toggle
                  checked={services[service.id]}
                  onChange={(on) => {
                    setServices({ ...services, [service.id]: on })
                    setSaved(false)
                  }}
                  aria-label={service.name}
                />
              </li>
            ))}
          </ul>
        </section>
        <div className="flex w-full flex-col gap-5 lg:w-[400px] lg:shrink-0">
          <section aria-labelledby="admin-seo-google" className={panel}>
            <h2 id="admin-seo-google" className={panelTitle}>
              Google preview
            </h2>
            <p className="text-[12px] text-[#4a4a4a]">{seo.domain}</p>
            <p className="text-[16px] font-medium break-words text-[#1a4dbf]">{form.title.trim() || 'Page title'}</p>
            <p className="text-[13px] break-words text-[#4a4a4a]">{form.description.trim() || 'Description'}</p>
          </section>
          <section aria-labelledby="admin-seo-whatsapp" className={panel}>
            <h2 id="admin-seo-whatsapp" className={panelTitle}>
              WhatsApp link preview
            </h2>
            <div className="flex flex-col gap-1.5 rounded-[12px] bg-[#dbf7e0] p-2.5">
              <span className="h-[140px] rounded-[8px] bg-[#ececea]" />
              <p className="truncate text-[13px] font-semibold text-[#111]">{store.name}</p>
              <p className="truncate text-[11px] text-[#4a4a4a]">{seo.domain}</p>
            </div>
          </section>
        </div>
      </div>
    </form>
  )
}

export default Seo
