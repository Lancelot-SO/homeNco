import { useState } from 'react'
import { Link, useMatch, useNavigate } from 'react-router'
import phoneIcon from '../../assets/orders/phone-16.svg'
import chatIcon from '../../assets/settings/chat-16.svg'
import mapPinIcon from '../../assets/settings/map-pin-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import StatusPill from '../../components/StatusPill'
import { textLink } from '../../components/styles'
import AddStoreModal from '../../components/settings/AddStoreModal'
import IconField from '../../components/settings/IconField'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import { settingsTable } from '../../components/settings/table'
import { seedSettingsStores, siteDomain, storeTypes } from '../../data/settings'
import { emailError, phoneError } from '../../data/staff'
import { useAdmin } from '../../session/admin'

const { headCell, cell } = settingsTable

function StoreSettings() {
  const { storeId } = useAdmin()
  const navigate = useNavigate()
  // The add-store dialog is this page at /admin/settings/stores/new, so links elsewhere can open it.
  const adding = Boolean(useMatch('/admin/settings/stores/new'))
  const [rows, setRows] = useState(seedSettingsStores)
  const [selectedId, setSelectedId] = useState(storeId)
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0]
  const [form, setForm] = useState(selected.details)
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState('')

  const edit = (field) => (event) => {
    setForm({ ...form, [field]: event.target.value })
    setSaved('')
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }

  const select = (row) => {
    setSelectedId(row.id)
    setForm(row.details)
    setErrors({})
    setSaved('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const save = () => {
    const found = { name: form.name.trim() ? '' : 'Enter the store name', email: emailError(form.email), phone: phoneError(form.phone), address: form.address.trim() ? '' : 'Enter the business address' }
    setErrors(found)
    if (Object.values(found).some(Boolean)) return
    const details = Object.fromEntries(Object.entries(form).map(([field, value]) => [field, value.trim()]))
    setRows(rows.map((row) => (row.id === selected.id ? { ...row, name: details.name, details } : row)))
    setForm(details)
    setSaved(`${details.name} details saved.`)
  }

  const closeDialog = () => navigate('/admin/settings')

  const create = (store) => {
    const base = seedSettingsStores[0].details
    const row = {
      id: store.slug,
      name: store.name,
      category: storeTypes.find((type) => type.id === store.type).label,
      address: `${siteDomain}/${store.slug}`,
      products: 0,
      status: 'soon',
      details: { name: store.name, tagline: '', email: store.email, phone: store.phone, address: base.address, hours: base.hours, registration: base.registration },
    }
    // The new store takes the place of the unnamed "New collection" row while there is one.
    setRows(rows.some((entry) => !entry.details) ? rows.map((entry) => (entry.details ? entry : row)) : [...rows, row])
    setSelectedId(row.id)
    setForm(row.details)
    setErrors({})
    setSaved(`${store.name} added. Finish its details below, then add products to take it live.`)
    closeDialog()
  }

  return (
    <>
      <SettingsPage title="Store details" description="Shown on receipts, invoices and the website footer." onSave={save} saved={saved}>
        <SettingsCard title={selected.name} description={`${selected.category} · ${selected.address}`}>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Field label="Store name" className="flex-1" name="store-name" autoComplete="organization" value={form.name} onChange={edit('name')} error={errors.name} />
            <Field label="Tagline" className="flex-1" name="tagline" value={form.tagline} onChange={edit('tagline')} />
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <IconField label="Support email" icon={chatIcon} className="flex-1" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={form.email} onChange={edit('email')} error={errors.email} />
            <IconField label="Phone / WhatsApp" icon={phoneIcon} className="flex-1" name="tel" type="tel" autoComplete="tel" value={form.phone} onChange={edit('phone')} error={errors.phone} />
          </div>
          <IconField label="Business address" icon={mapPinIcon} name="address" autoComplete="street-address" value={form.address} onChange={edit('address')} error={errors.address} />
          <div className="flex flex-col gap-4 sm:flex-row">
            <Field label="Opening hours" className="flex-1" name="hours" value={form.hours} onChange={edit('hours')} />
            <Field label="Business registration" className="flex-1" name="registration" value={form.registration} onChange={edit('registration')} />
          </div>
        </SettingsCard>
        <SettingsCard
          title="Stores"
          description="Each store has its own catalogue and branding but shares orders, customers and payments."
          action={
            <Link to="/admin/settings/stores/new" className={`${textLink} text-[13px]`}>
              + Add store
            </Link>
          }
        >
          <div className={settingsTable.frame}>
            <div className={settingsTable.scroll}>
              <table className={`${settingsTable.table} min-w-[640px]`}>
                <colgroup>
                  <col />
                  <col className="w-[236px]" />
                  <col className="w-[106px]" />
                  <col className="w-[126px]" />
                  <col className="w-[100px]" />
                </colgroup>
                <thead>
                  <tr className={settingsTable.headRow}>
                    <th scope="col" className={`${headCell} pl-5`}>
                      Store
                    </th>
                    <th scope="col" className={headCell}>
                      Address
                    </th>
                    <th scope="col" className={`${headCell} text-right`}>
                      Products
                    </th>
                    <th scope="col" className={headCell}>
                      Status
                    </th>
                    <th scope="col" className={`${headCell} pr-5`}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className={settingsTable.row}>
                      <td className={`${cell} pl-5`}>
                        <div className="flex flex-col gap-0.5">
                          <span className="truncate font-semibold">{row.name}</span>
                          <span className="truncate text-[12px] text-[#6b6b6b]">{row.category}</span>
                        </div>
                      </td>
                      <td className={`${cell} truncate`}>{row.address || '—'}</td>
                      <td className={`${cell} text-right`}>{row.products}</td>
                      <td className={cell}>{row.status === 'live' ? <StatusPill tone="success">Live</StatusPill> : <StatusPill tone="warning">Coming soon</StatusPill>}</td>
                      <td className={`${cell} pr-5`}>
                        {row.details ? (
                          <Button variant="secondary" size="xs" className="text-[13px]" aria-label={`Edit ${row.name}`} aria-pressed={row.id === selected.id} onClick={() => select(row)}>
                            Edit
                          </Button>
                        ) : (
                          <Button variant="secondary" size="xs" className="text-[13px]" to="/admin/settings/stores/new">
                            Set up
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SettingsCard>
      </SettingsPage>
      {adding && <AddStoreModal takenSlugs={rows.filter((row) => row.details).map((row) => row.address.split('/')[1] ?? '')} defaults={seedSettingsStores[0].details} onCreate={create} onClose={closeDialog} />}
    </>
  )
}

export default StoreSettings
