import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import closeIcon from '../../assets/discounts/close-16.svg'
import chevronDown from '../../assets/icons/chevron-down-ink-14.svg'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import Toggle from '../../components/Toggle'
import CodeChip from '../../components/discounts/CodeChip'
import { useDiscounts } from '../../components/discounts/discounts'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { appliesLabel, datesLabel, discountCategories, discountErrors, discountFromForm, discountStats, discountStatus, discountTabs, discountTypes, emptyDiscountForm, usedLabel } from '../../data/discounts'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const pageSize = 6
const noteTones = { success: 'text-[#027a48]', neutral: 'text-[#6b6b6b]' }

const panelLabel = 'text-[13px] font-medium text-[#1f1d1a]'
const panelInput = 'w-full rounded-[10px] border bg-white px-[14px] py-3 text-[14px] text-[#1f1d1a] outline-none placeholder:text-[#7a7772] focus:border-brand disabled:bg-[#f6f5f3]'

// Field of the quick "New discount" panel, which is drawn a little heavier than the admin's form fields.
function PanelField({ label, error, className = '', children }) {
  return (
    <label className={`flex min-w-0 flex-col gap-2 ${className}`}>
      <span className={panelLabel}>{label}</span>
      {children}
      {error && <span className="text-[12px] font-medium text-[#b42318]">{error}</span>}
    </label>
  )
}

const border = (error) => (error ? 'border-[#b42318]' : 'border-[#d2d0cc]')

function NewDiscount({ onClose, onCreate, taken, storeId }) {
  const [form, setForm] = useState({ ...emptyDiscountForm, stores: [storeId] })
  const [errors, setErrors] = useState({})
  const set = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  const submit = (event) => {
    event.preventDefault()
    // "20%" and "GHS 200" are fine to type: only the number is kept.
    const cleaned = { ...form, value: form.value.replace(/[^\d.]/g, ''), minOrder: form.minOrder.replace(/[^\d.]/g, '') }
    const next = discountErrors(cleaned, taken)
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onCreate(discountFromForm(cleaned))
    setForm({ ...emptyDiscountForm, stores: [storeId] })
  }

  return (
    <form onSubmit={submit} noValidate aria-labelledby="admin-new-discount" className={`${card} flex w-full flex-col gap-[14px] border-[#e7e5e1] px-6 py-[22px] lg:w-[340px] lg:shrink-0`}>
      <div className="flex items-center gap-3">
        <h2 id="admin-new-discount" className="min-w-0 flex-1 text-[17px] font-semibold text-[#1f1d1a]">
          New discount
        </h2>
        <button type="button" onClick={onClose} aria-label="Close new discount" className={`shrink-0 rounded-[4px] ${focusRing}`}>
          <img src={closeIcon} alt="" />
        </button>
      </div>
      <PanelField label="Discount code" error={errors.code}>
        <input value={form.code} onChange={set('code')} placeholder="e.g. KITCHEN20" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-invalid={errors.code ? true : undefined} className={`${panelInput} ${border(errors.code)}`} />
      </PanelField>
      <div className="flex flex-col gap-2">
        <span id="admin-new-discount-type" className={panelLabel}>
          Type
        </span>
        <div role="group" aria-labelledby="admin-new-discount-type" className="flex flex-wrap items-center gap-1.5">
          {discountTypes.map((type) => {
            const selected = form.type === type.id
            return (
              <button
                key={type.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setForm((current) => ({ ...current, type: type.id }))}
                className={`border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap ${focusRing} ${selected ? 'rounded-full border-brand bg-brand text-white' : 'rounded-[10px] border-[#d2d0cc] text-[#1f1d1a] hover:bg-[#f6f5f3]'}`}
              >
                {type.label}
              </button>
            )
          })}
        </div>
      </div>
      <div className="flex items-start gap-2.5">
        <PanelField label="Value" error={errors.value} className="flex-1">
          <input
            value={form.type === 'delivery' ? '' : form.value}
            onChange={set('value')}
            disabled={form.type === 'delivery'}
            placeholder={form.type === 'percent' ? '20%' : form.type === 'fixed' ? 'GHS 50' : 'Free'}
            inputMode="decimal"
            aria-invalid={errors.value ? true : undefined}
            className={`${panelInput} ${border(errors.value)}`}
          />
        </PanelField>
        <PanelField label="Minimum spend" error={errors.minOrder} className="flex-1">
          <input value={form.minOrder} onChange={set('minOrder')} placeholder="GHS 200" inputMode="decimal" aria-invalid={errors.minOrder ? true : undefined} className={`${panelInput} ${border(errors.minOrder)}`} />
        </PanelField>
      </div>
      <PanelField label="Applies to">
        <span className="relative">
          <select value={form.category} onChange={set('category')} className={`${panelInput} appearance-none border-[#d2d0cc] pr-10`}>
            {discountCategories(storeId, form.category).map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
          <img src={chevronDown} alt="" className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2" />
        </span>
      </PanelField>
      <div className="flex items-start gap-2.5">
        <PanelField label="Starts" className="flex-1">
          <input type="date" value={form.start} onChange={set('start')} className={`${panelInput} border-[#d2d0cc] px-2.5`} />
        </PanelField>
        <PanelField label="Ends" error={errors.end} className="flex-1">
          <input type="date" value={form.end} onChange={set('end')} aria-invalid={errors.end ? true : undefined} className={`${panelInput} px-2.5 ${border(errors.end)}`} />
        </PanelField>
      </div>
      <PanelField label="Usage limit" error={errors.limit}>
        <input value={form.limit} onChange={set('limit')} placeholder="Leave empty for no limit" inputMode="numeric" aria-invalid={errors.limit ? true : undefined} className={`${panelInput} ${border(errors.limit)}`} />
      </PanelField>
      <Toggle checked={form.perCustomer === '1'} onChange={(on) => setForm((current) => ({ ...current, perCustomer: on ? '1' : '' }))} className="self-start">
        One use per customer
      </Toggle>
      <Button type="submit" className="w-full">
        Create discount
      </Button>
    </form>
  )
}

function Discounts() {
  const { discounts, addDiscount, updateDiscount } = useDiscounts()
  const { storeId } = useAdmin()
  const { orders } = useOrders()
  const location = useLocation()
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [panelOpen, setPanelOpen] = useState(true)
  // A discount saved on the create or edit screen comes back here with a message.
  const [notice, setNotice] = useState(location.state?.notice ?? '')

  const statuses = discounts.map(discountStatus)
  const live = discounts.filter((entry, index) => statuses[index].state === 'active' && entry.on)
  const endingSoon = live.filter((entry) => discountStatus(entry).daysLeft != null).length
  const stats = [{ label: 'Active discounts', value: String(live.length), note: `${endingSoon} end${endingSoon === 1 ? 's' : ''} this week`, tone: 'neutral' }, ...discountStats(orders)]

  const shown = discounts.filter(discountTabs.find((entry) => entry.id === tab).matches)
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const changeTab = (id) => {
    setTab(id)
    setPage(1)
  }
  const create = (discount) => {
    addDiscount(discount)
    changeTab('all')
    setNotice(`Discount ${discount.code} created.`)
  }
  const switchOn = (entry, on) => {
    updateDiscount(entry.code, { on })
    setNotice(`${entry.code} ${on ? 'turned on' : 'paused'}.`)
  }

  return (
    <>
      <PageHeader
        title="Discounts"
        actions={
          <>
            <Button variant="secondary" to="/admin/discounts/referrals">
              Referrals
            </Button>
            <Button icon={plusIcon} to="/admin/discounts/new">
              Create discount
            </Button>
          </>
        }
      >
        Create coupon codes, sales and free delivery offers.
      </PageHeader>
      <div className="flex flex-wrap gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-[14px] px-5 py-[18px]`}>
            <p className="text-[14px] font-medium text-[#4a4a4a]">{stat.label}</p>
            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 whitespace-nowrap">
              <span className="text-[30px] font-semibold text-[#111]">{stat.value}</span>
              <span className={`text-[12px] font-medium ${noteTones[stat.tone]}`}>{stat.note}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <Tabs label="Discount status" active={tab} onChange={changeTab} tabs={discountTabs.map((entry) => ({ id: entry.id, label: entry.label, count: discounts.filter(entry.matches).length }))} />
          <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
            {notice}
          </p>
          <div className={`${card} overflow-hidden border-[#e7e5e1]`}>
            <div className="relative overflow-x-auto">
              <table className={`${table.table} min-w-[700px]`}>
                <colgroup>
                  <col />
                  <col className="w-[154px]" />
                  <col className="w-[114px]" />
                  <col className="w-[118px]" />
                  <col className="w-[130px]" />
                  <col className="w-[60px]" />
                </colgroup>
                <thead>
                  <tr className={table.headRow}>
                    <th scope="col" className={`${table.headCell} pr-[14px] pl-5`}>Code</th>
                    <th scope="col" className={`${table.headCell} pr-[14px]`}>Applies to</th>
                    <th scope="col" className={`${table.headCell} pr-[14px]`}>Used</th>
                    <th scope="col" className={`${table.headCell} pr-[14px]`}>Dates</th>
                    <th scope="col" className={`${table.headCell} pr-[14px]`}>Status</th>
                    <th scope="col" className={`${table.headCell} pr-5`}>ON</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((entry) => {
                    const status = discountStatus(entry)
                    const over = status.state === 'expired'
                    return (
                      <tr key={entry.code} className={table.row}>
                        <td className="py-[14px] pr-[14px] pl-5">
                          <div className="flex flex-col items-start gap-1">
                            <Link to={`/admin/discounts/${entry.code}`} className={`rounded-[8px] after:absolute after:inset-0 ${focusRing}`}>
                              <CodeChip>{entry.code}</CodeChip>
                            </Link>
                            <span className={`${table.sub} max-w-full`}>{entry.summary}</span>
                          </div>
                        </td>
                        <td className={`${table.cell} truncate pr-[14px]`}>{appliesLabel(entry)}</td>
                        <td className="py-[14px] pr-[14px]">
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[13px] font-medium whitespace-nowrap text-[#1f1d1a]">{usedLabel(entry)}</span>
                            {entry.limit && (
                              <span aria-hidden="true" className="h-1.5 w-[90px] overflow-hidden rounded-full bg-[#efeeeb]">
                                <span style={{ width: Math.max(4, Math.round((Math.min(entry.used, entry.limit) / entry.limit) * 90)) }} className="block h-1.5 rounded-full bg-[#e3a400]" />
                              </span>
                            )}
                          </div>
                        </td>
                        <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{datesLabel(entry)}</td>
                        <td className="py-[14px] pr-[14px]">
                          <StatusPill tone={status.tone}>{status.label}</StatusPill>
                        </td>
                        <td className="py-[14px] pr-5">
                          {/* A discount that has ended or run out stays off: it is edited to bring it back. */}
                          <Toggle checked={entry.on && !over} disabled={over} onChange={(on) => switchOn(entry, on)} aria-label={`${entry.code} on`} className={`relative z-10 align-middle ${over ? 'cursor-not-allowed' : ''}`} />
                        </td>
                      </tr>
                    )
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                        No discounts here yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
              {shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${shown.length} discounts` : 'No discounts to show'}
            </Pagination>
          </div>
        </div>
        {panelOpen && <NewDiscount onClose={() => setPanelOpen(false)} onCreate={create} taken={discounts.map((entry) => entry.code)} storeId={storeId} />}
      </div>
    </>
  )
}

export default Discounts
