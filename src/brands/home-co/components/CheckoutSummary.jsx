import { Link } from 'react-router'
import arrowRight from '../assets/icons/checkout-arrow-right-14.svg'
import chat from '../assets/icons/checkout-chat-18.svg'
import mobileArrowRight from '../assets/icons/checkout-m-arrow-right-12.svg'
import { formatMoney, itemMeta, totalsNote } from '../data/checkout'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'

export function CheckoutItemThumb({ item, className = '' }) {
  return (
    <span aria-hidden className={`block shrink-0 overflow-hidden bg-[#f5f5f5] ${className}`}>
      <img src={item.image} alt="" loading="lazy" className="size-full object-cover mix-blend-multiply" />
    </span>
  )
}

function Row({ label, value, positive = false }) {
  return (
    <div className="flex items-start justify-between gap-4 text-[13px] leading-[1.45]">
      <dt className="text-[#5b5853]">{label}</dt>
      <dd className={`whitespace-nowrap ${positive ? 'text-[#027a48]' : 'text-[#1f1d1a]'}`}>{value}</dd>
    </div>
  )
}

// Desktop order column: the basket lines, the totals with the main action, and the help note.
// `action` = { label, onClick }; without onClick the button submits the form around it.
export function CheckoutSummary({ items, promo, totals, deliveryLabel, action, terms }) {
  return (
    <aside aria-label="Order summary" className="hidden w-[440px] shrink-0 flex-col gap-3 lg:sticky lg:top-4 lg:flex">
      <section className="flex flex-col gap-[14px] rounded-[12px] border border-line bg-white px-[22px] py-5">
        <div className="flex items-start justify-between">
          <h2 className="text-[20px] leading-none font-semibold tracking-[-0.01em] text-[#1f1d1a]">Your order</h2>
          <Link to="/cart" className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:underline">
            Edit
          </Link>
        </div>
        <ul className="flex flex-col gap-[14px]">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3">
              <CheckoutItemThumb item={item} className="size-14 rounded-[10px]" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.4]">
                <p className="truncate text-[14px] font-medium text-[#1f1d1a]">{item.name}</p>
                <p className="truncate text-[12px] text-[#7a7772]">{itemMeta(item)}</p>
              </div>
              <p className="text-[14px] leading-[1.4] font-medium whitespace-nowrap text-[#1f1d1a]">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 rounded-[14px] border border-[#e7e5e1] bg-white px-[22px] py-5">
        <dl className="flex flex-col gap-3">
          <Row label="Subtotal" value={formatMoney(totals.subtotal)} />
          {totals.discount > 0 && <Row label={promo?.code ? `Discount · ${promo.code}` : 'Discount'} value={`− ${formatMoney(totals.discount)}`} positive />}
          <Row label={deliveryLabel} value={totals.delivery ? formatMoney(totals.delivery) : 'Free'} positive={!totals.delivery} />
          {totals.credit > 0 && <Row label="Store credit" value={`− ${formatMoney(totals.credit)}`} positive />}
          {totals.tax > 0 && <Row label="VAT & levies (included in prices)" value={formatMoney(totals.tax)} />}
          <div className="h-px bg-[#e7e5e1]" />
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[14px] leading-[1.5] text-[#5b5853]">Total</dt>
            <dd className="text-[34px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-[#1f1d1a]">{formatMoney(totals.total)}</dd>
          </div>
        </dl>
        <button
          type={action.onClick ? 'button' : 'submit'}
          onClick={action.onClick}
          className="flex w-full items-center justify-between rounded-[10px] bg-brand py-2 pr-2 pl-[22px] text-left text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {action.label}
          <span className="flex size-[38px] items-center justify-center rounded-full bg-white">
            <Icon src={arrowRight} />
          </span>
        </button>
        <p className="text-[12px] leading-[1.4] text-[#5b5853]">{terms}</p>
      </section>

      <p className="flex items-center gap-2.5 rounded-[12px] border border-line bg-white px-4 py-[14px] text-[12px] leading-[1.4] text-[#5b5853]">
        <Icon src={chat} />
        <span className="flex-1">Stuck? WhatsApp +233 20 738 6135 and we’ll finish the order with you.</span>
      </p>
    </aside>
  )
}

// Mobile pay bar pinned to the bottom of the screen.
export function CheckoutStickyBar({ totals, action }) {
  return (
    <div className="fixed inset-x-4 bottom-4 z-20 flex items-center gap-2.5 rounded-[10px] border border-line bg-white py-2 pr-2 pl-[18px] lg:hidden">
      <div className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
        <p className="text-[19px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatMoney(totals.total)}</p>
        <p className="truncate text-[12px] leading-[1.4] text-[#027a48]">{totalsNote(totals)}</p>
      </div>
      <button
        type={action.onClick ? 'button' : 'submit'}
        onClick={action.onClick}
        className="flex shrink-0 items-center gap-2 rounded-[10px] bg-brand py-1.5 pr-1.5 pl-4 text-left text-[14px] leading-none font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {action.label}
        <span className="flex size-8 items-center justify-center rounded-full bg-white">
          <Icon src={mobileArrowRight} />
        </span>
      </button>
    </div>
  )
}
