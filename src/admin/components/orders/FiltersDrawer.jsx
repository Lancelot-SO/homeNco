import { useState } from 'react'
import chevronDown from '../../assets/icons/chevron-down-ink-14.svg'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Chip from '../Chip'
import Drawer from '../Drawer'
import { ModalActions } from '../Modal'
import { filterAreas, filterDeliveries, filterPayments, filterStores, noMoreFilters } from '../../data/orders'

const heading = 'text-[13px] font-semibold text-[#111]'
const without = (list, value) => (list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value])

function AmountInput({ label, value, onChange }) {
  return (
    <label className="flex min-w-0 flex-1 items-center gap-2 rounded-[12px] border border-line bg-white px-[14px] py-[11px] focus-within:border-brand">
      <span aria-hidden="true" className="text-[13px] text-[#6b6b6b]">
        GHS
      </span>
      <input aria-label={label} inputMode="numeric" value={value} onChange={(event) => onChange(event.target.value.replace(/[^\d,]/g, ''))} placeholder={label === 'Lowest order value' ? 'Min' : 'Max'} className="w-full min-w-0 bg-transparent text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b]" />
    </label>
  )
}

// "More filters" on the Orders list. Choices are a draft until "Show … orders" applies them;
// `countFor(filters)` says how many orders a draft would show.
function FiltersDrawer({ applied, shown, countFor, onApply, onClose }) {
  const [draft, setDraft] = useState(applied)
  const set = (patch) => setDraft((current) => ({ ...current, ...patch }))
  const count = countFor(draft)

  return (
    <Drawer title="Filters" subtitle={`Showing ${shown.toLocaleString('en-GB')} order${shown === 1 ? '' : 's'}`} onClose={onClose}>
      <fieldset className="flex flex-col gap-5">
        <legend className={`${heading} float-left`}>Store</legend>
        <div className="flex flex-wrap gap-1.5">
          {filterStores.map((store) => (
            <Chip key={store.value} selected={draft.store === store.value} onClick={() => set({ store: store.value })}>
              {store.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-5">
        <legend className={`${heading} float-left`}>Payment</legend>
        <div className="flex flex-wrap gap-1.5">
          {filterPayments.map((payment) => (
            <Chip key={payment.value} selected={draft.payments.includes(payment.value)} onClick={() => set({ payments: without(draft.payments, payment.value) })}>
              {payment.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-5">
        <legend className={`${heading} float-left`}>Delivery</legend>
        <div className="flex flex-wrap gap-1.5">
          {filterDeliveries.map((delivery) => (
            <Chip key={delivery.value} selected={draft.deliveries.includes(delivery.value)} onClick={() => set({ deliveries: without(draft.deliveries, delivery.value) })}>
              {delivery.label}
            </Chip>
          ))}
        </div>
      </fieldset>
      <label htmlFor="order-filter-area" className={heading}>
        Area
      </label>
      <div className="relative">
        <select id="order-filter-area" value={draft.area} onChange={(event) => set({ area: event.target.value })} className="w-full appearance-none rounded-[10px] border border-line bg-white py-[11px] pr-10 pl-[14px] text-[14px] font-medium text-[#111] outline-none focus:border-brand">
          {filterAreas.map((area) => (
            <option key={area}>{area}</option>
          ))}
        </select>
        <img src={chevronDown} alt="" className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2" />
      </div>
      <fieldset className="flex flex-col gap-5">
        <legend className={`${heading} float-left`}>Order value</legend>
        <div className="flex gap-4">
          <AmountInput label="Lowest order value" value={draft.min} onChange={(min) => set({ min })} />
          <AmountInput label="Highest order value" value={draft.max} onChange={(max) => set({ max })} />
        </div>
      </fieldset>
      <Checkbox size="sm" checked={draft.hasNote} onChange={(hasNote) => set({ hasNote })} className="self-start">
        Has a note from the customer
      </Checkbox>
      <Checkbox size="sm" checked={draft.firstTime} onChange={(firstTime) => set({ firstTime })} className="self-start">
        First-time customers only
      </Checkbox>
      <div className="min-h-0 flex-1" />
      <ModalActions>
        <Button variant="secondary" onClick={() => setDraft(noMoreFilters)}>
          Clear all
        </Button>
        <Button onClick={() => onApply(draft)}>
          Show {count.toLocaleString('en-GB')} order{count === 1 ? '' : 's'}
        </Button>
      </ModalActions>
    </Drawer>
  )
}

export default FiltersDrawer
