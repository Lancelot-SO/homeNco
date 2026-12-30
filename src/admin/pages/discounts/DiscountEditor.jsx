import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import radioOff from '../../assets/discounts/radio-off-16.svg'
import radioOn from '../../assets/discounts/radio-on-16.svg'
import calendarIcon from '../../assets/icons/calendar-16.svg'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import Toggle from '../../components/Toggle'
import AffixField from '../../components/discounts/AffixField'
import { useDiscounts } from '../../components/discounts/discounts'
import { card, focusRing } from '../../components/styles'
import { datesLabel, discountCategories, discountErrors, discountFromForm, discountTypes, emptyDiscountForm, formFromDiscount, offerLabel, storesLabel } from '../../data/discounts'
import { formatGhs } from '../../data/orders'
import { stores } from '../../data/stores'
import { useAdmin } from '../../session/admin'
import DiscountMissing from './DiscountMissing'

const heading = 'text-[16px] font-semibold text-[#111]'
const subscribers = '2,148'

// Create a discount (/discounts/new) or edit one (/discounts/:code/edit): the same form either way.
function DiscountEditor() {
  const { code } = useParams()
  const { discounts, getDiscount, addDiscount, updateDiscount } = useDiscounts()
  const existing = code ? getDiscount(code) : undefined
  if (code && !existing) return <DiscountMissing code={code} />
  // Keyed so that going from one discount's form to another starts from that discount's values.
  return <EditorForm key={code ?? 'new'} existing={existing} taken={discounts.filter((entry) => entry !== existing).map((entry) => entry.code)} onSave={existing ? (discount) => updateDiscount(existing.code, discount) : addDiscount} />
}

function EditorForm({ existing, taken, onSave }) {
  const navigate = useNavigate()
  const { storeId } = useAdmin()
  const [form, setForm] = useState(existing ? formFromDiscount(existing) : { ...emptyDiscountForm, stores: [storeId] })
  const [announce, setAnnounce] = useState(!existing)
  const [errors, setErrors] = useState({})
  const back = existing ? `/admin/discounts/${existing.code}` : '/admin/discounts'

  const change = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }
  const typed = (field) => (event) => change(field, event.target.value)
  const toggleStore = (id) => change('stores', form.stores.includes(id) ? form.stores.filter((entry) => entry !== id) : [...form.stores, id])

  const save = (event) => {
    event.preventDefault()
    const next = discountErrors(form, taken)
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    const discount = discountFromForm(form, existing)
    onSave(discount)
    navigate('/admin/discounts', { state: { notice: `Discount ${discount.code} ${existing ? 'saved' : 'created'}.${announce ? ` ${subscribers} WhatsApp subscribers will be told when it starts.` : ''}` } })
  }

  const value = Number(form.value)
  const summary = [
    form.type === 'delivery' || value > 0 ? offerLabel({ ...form, value }) : '',
    Number(form.minOrder) > 0 ? `Orders over ${formatGhs(Number(form.minOrder))}` : '',
    form.firstOrder && form.category !== 'all' ? 'First order only' : '',
    form.stores.length ? storesLabel(form.stores) : '',
    [datesLabel(form, { repeatMonth: true }), [form.limit ? `${Number(form.limit).toLocaleString('en-GB')} uses` : 'No limit', form.perCustomer ? `${form.perCustomer} per customer` : ''].filter(Boolean).join(', ')].join(' · '),
  ].filter(Boolean)

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={existing ? 'Edit discount' : 'Create discount'}
        actions={
          <>
            <Button variant="secondary" to={back}>
              Cancel
            </Button>
            <Button type="submit">Save discount</Button>
          </>
        }
      >
        Codes customers type at checkout, or automatic offers.
      </PageHeader>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <fieldset className={`${card} flex min-w-0 flex-col gap-4 p-6`}>
            <legend className={`${heading} float-left`}>Type</legend>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              {discountTypes.map((type) => {
                const selected = form.type === type.id
                return (
                  <label key={type.id} className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-[12px] border px-[14px] py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${selected ? 'border-brand' : 'border-line hover:bg-[#fbfaf9]'}`}>
                    <input type="radio" name="discount-type" value={type.id} checked={selected} onChange={() => change('type', type.id)} className="sr-only" />
                    <img src={selected ? radioOn : radioOff} alt="" className="shrink-0" />
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-[13px] font-semibold text-[#111]">{type.label}</span>
                      <span className="text-[12px] text-[#6b6b6b]">{type.hint}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
          <section aria-labelledby="admin-discount-details" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-discount-details" className={heading}>
              Details
            </h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Code" className="flex-1" name="code" placeholder="DECEMBER15" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={form.code} onChange={typed('code')} error={errors.code} />
              {form.type === 'delivery' ? (
                <AffixField label="Value" className="flex-1" value="Free delivery" disabled readOnly />
              ) : (
                <AffixField label="Value" className="flex-1" name="value" inputMode="decimal" placeholder={form.type === 'percent' ? '15' : '50.00'} prefix={form.type === 'fixed' ? 'GHS' : undefined} suffix={form.type === 'percent' ? '%' : undefined} value={form.value} onChange={typed('value')} error={errors.value} />
              )}
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <AffixField label="Minimum order" className="flex-1" name="minimum-order" inputMode="decimal" placeholder="300.00" prefix="GHS" value={form.minOrder} onChange={typed('minOrder')} error={errors.minOrder} />
              <SelectField label="Applies to" className="flex-1" value={form.category} onChange={(next) => change('category', next)} options={discountCategories} />
            </div>
            <div className="flex flex-col gap-1.5">
              <div role="group" aria-label="Stores" className="flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] font-medium text-[#4a4a4a]">Stores:</span>
                {stores.map((store) => {
                  const selected = form.stores.includes(store.id)
                  return (
                    <button key={store.id} type="button" aria-pressed={selected} onClick={() => toggleStore(store.id)} className={`rounded-[10px] border px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap ${focusRing} ${selected ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:bg-[#f6f5f3]'}`}>
                      {store.name}
                    </button>
                  )
                })}
              </div>
              {errors.stores && <p className="text-[12px] font-medium text-[#b42318]">{errors.stores}</p>}
            </div>
          </section>
          <section aria-labelledby="admin-discount-limits" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-discount-limits" className={heading}>
              Limits &amp; dates
            </h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <AffixField label="Starts" className="flex-1" name="starts" type="datetime-local" icon={calendarIcon} value={form.start} onChange={typed('start')} />
              <AffixField label="Ends" className="flex-1" name="ends" type="datetime-local" icon={calendarIcon} value={form.end} onChange={typed('end')} error={errors.end} />
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Field label="Total uses" className="flex-1" name="total-uses" inputMode="numeric" placeholder="No limit" value={form.limit} onChange={typed('limit')} error={errors.limit} />
              <Field label="Per customer" className="flex-1" name="per-customer" inputMode="numeric" placeholder="No limit" value={form.perCustomer} onChange={typed('perCustomer')} error={errors.perCustomer} />
            </div>
            <Checkbox size="sm" checked={form.firstOrder} onChange={(on) => change('firstOrder', on)} className="self-start">
              First order only
            </Checkbox>
            <Checkbox size="sm" checked={form.combine} onChange={(on) => change('combine', on)} className="self-start">
              Can be combined with other discounts
            </Checkbox>
          </section>
        </div>
        <div className="flex w-full flex-col gap-5 lg:w-[340px] lg:shrink-0">
          <section aria-labelledby="admin-discount-summary" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-discount-summary" className={heading}>
              Summary
            </h2>
            <p className={`text-[22px] font-bold break-all ${form.code.trim() ? 'text-[#111]' : 'text-[#6b6b6b]'}`}>{form.code.trim() || 'No code yet'}</p>
            <ul className="flex flex-col gap-4">
              {summary.map((line) => (
                <li key={line} className="flex gap-2 text-[13px] text-[#4a4a4a]">
                  <span aria-hidden="true">·</span>
                  {line}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="admin-discount-share" className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="admin-discount-share" className={heading}>
              Share
            </h2>
            <p className="text-[13px] text-[#4a4a4a]">Send to {subscribers} WhatsApp subscribers when it starts</p>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#111]">Announce on WhatsApp</span>
              <Toggle checked={announce} onChange={setAnnounce} aria-label="Announce on WhatsApp" />
            </div>
          </section>
        </div>
      </div>
    </form>
  )
}

export default DiscountEditor
