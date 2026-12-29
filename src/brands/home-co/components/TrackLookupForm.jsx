import { useState } from 'react'
import searchIcon from '../assets/icons/track-search-white-14.svg'
import { lookupCopy } from '../data/tracking'
import Icon from '../../../shared/components/Icon'

const field =
  'flex flex-col gap-1.5 lg:flex-row lg:items-center lg:gap-2 lg:rounded-[10px] lg:bg-white lg:px-4 lg:py-[9px] lg:focus-within:shadow-[0_0_0_1px_#1f1d1a]'
const label = 'text-[12px] leading-[normal] font-medium whitespace-nowrap text-[#6b6b6b] lg:leading-[1.4] lg:font-normal lg:text-[#7a7772]'
const input =
  'w-full min-w-0 rounded-[10px] border border-line bg-white p-[14px] text-[15px] leading-[normal] text-[#111] outline-none placeholder:text-[#b3b3b3] focus:border-[#1f1d1a] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-[14px] lg:leading-[1.4] lg:font-medium lg:text-[#1f1d1a]'

// Order number + phone lookup: stacked fields on mobile, one compact bar on desktop.
// Remount it (with `key`) to reset the fields to new defaults.
function TrackLookupForm({ defaultOrder = '', defaultPhone = '', orderRef, onSubmit }) {
  const [order, setOrder] = useState(defaultOrder)
  const [phone, setPhone] = useState(defaultPhone)

  const submit = (event) => {
    event.preventDefault()
    if (order.trim()) onSubmit({ order: order.trim().toUpperCase(), phone: phone.trim() })
  }

  return (
    <form onSubmit={submit} aria-label="Find an order" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-1.5 lg:rounded-[10px] lg:bg-[#f5f5f5] lg:p-1.5">
      <label className={field}>
        <span className={label}>
          {lookupCopy.orderLabelShort}
          <span className="lg:sr-only"> number</span>
        </span>
        <input
          ref={orderRef}
          name="order"
          required
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="HC-10482"
          value={order}
          onChange={(event) => setOrder(event.target.value)}
          className={`${input} lg:w-[76px]`}
        />
      </label>
      <label className={field}>
        <span className={label}>
          {lookupCopy.phoneLabelShort}
          <span className="lg:sr-only"> number</span>
        </span>
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="024 123 4567"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className={`${input} lg:w-[96px]`}
        />
      </label>
      <button
        type="submit"
        className="flex items-center justify-center gap-1.5 rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:py-2.5 lg:text-[14px] lg:leading-none"
      >
        <Icon src={searchIcon} className="hidden lg:block" />
        {lookupCopy.submitShort}
        <span className="lg:sr-only">order</span>
      </button>
    </form>
  )
}

export default TrackLookupForm
