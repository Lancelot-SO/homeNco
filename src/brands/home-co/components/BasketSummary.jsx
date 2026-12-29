import { Link } from 'react-router'
import arrowRight from '../assets/icons/basket-arrow-right-14.svg'
import lockIcon from '../assets/icons/basket-lock-13.svg'
import whatsappIcon from '../assets/icons/basket-whatsapp-green-18.svg'
import { approxUsd, formatMoney, paymentMethods } from '../data/basket'
import Icon from '../../../shared/components/Icon'
import BasketPromo from './BasketPromo'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const row = 'flex w-full items-start justify-between gap-4 text-[13px] leading-[1.45] whitespace-nowrap'
const divider = 'hidden h-px w-full bg-[#e7e5e1] lg:block'

// Order summary: a short totals card on mobile (the total and checkout button sit in the sticky bar there),
// the full card with total, checkout and payment methods from `lg`.
function BasketSummary({ totals, whatsAppLink }) {
  const { count, subtotal, discount, delivery, total } = totals

  return (
    <section aria-labelledby="basket-summary-title" className="flex flex-col items-start gap-2.5 rounded-[12px] border border-line bg-white px-[18px] py-4 lg:gap-[14px] lg:rounded-[14px] lg:border-[#e7e5e1] lg:p-6">
      <h2 id="basket-summary-title" className="sr-only text-[24px] leading-none font-semibold tracking-[-0.015em] text-[#1f1d1a] lg:not-sr-only">
        Order summary
      </h2>

      <BasketPromo />

      <div className={divider} />
      <dl className="flex w-full flex-col gap-2.5 lg:gap-[14px]">
        <div className={row}>
          <dt className="text-[#5b5853]">
            Subtotal
            <span className="hidden lg:inline">
              {' '}
              ({count} {count === 1 ? 'item' : 'items'})
            </span>
          </dt>
          <dd className="text-[#1f1d1a]">{formatMoney(subtotal)}</dd>
        </div>
        <div className={row}>
          <dt className="text-[#5b5853]">Discount</dt>
          <dd className={discount > 0 ? 'text-[#e3a400] lg:text-[#027a48]' : 'text-[#111] lg:text-[#027a48]'}>{discount > 0 ? `− ${formatMoney(discount)}` : formatMoney(0)}</dd>
        </div>
        <div className={row}>
          <dt className="text-[#5b5853]">
            Delivery<span className="hidden lg:inline"> · standard</span>
          </dt>
          <dd className={delivery === 0 ? 'text-[#e3a400] lg:text-[#027a48]' : 'text-[#1f1d1a]'}>{delivery === 0 ? 'Free' : formatMoney(delivery)}</dd>
        </div>
      </dl>
      <div className={divider} />

      <div className="hidden w-full flex-wrap items-end justify-between gap-x-4 gap-y-1 whitespace-nowrap lg:flex">
        <p className="flex flex-col gap-0.5 text-[#5b5853]">
          <span className="text-[13px] leading-[1.45]">Total</span>
          <span className="text-[12px] leading-[1.4]">≈ {approxUsd(total)} · incl. VAT</span>
        </p>
        <p className="text-[36px] leading-none font-bold tracking-[-0.02em] text-[#1f1d1a]">{formatMoney(total)}</p>
      </div>

      <Link to="/checkout/start" className={`hidden w-full items-center justify-between rounded-[10px] bg-brand py-2 pr-2 pl-[22px] text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#5a2410] lg:flex ${focusRing}`}>
        Checkout securely
        <span className="flex size-[38px] items-center justify-center rounded-full bg-white">
          <Icon src={arrowRight} />
        </span>
      </Link>
      <a
        href={whatsAppLink}
        target="_blank"
        rel="noreferrer"
        className={`hidden h-[54px] w-full items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] border-[#1daa61] bg-white px-5 text-[15px] leading-[normal] font-semibold text-[#1daa61] transition-colors hover:bg-[#edf7f0] lg:flex ${focusRing}`}
      >
        <Icon src={whatsappIcon} />
        Send order on WhatsApp
      </a>

      <ul aria-label="Ways to pay" className="hidden w-full flex-wrap gap-1.5 lg:flex">
        {paymentMethods.map((method) => (
          <li key={method} className="rounded-[10px] border border-[#e7e5e1] bg-[#f6f5f3] px-2.5 py-[5px] text-[12px] leading-[1.4] text-[#5b5853]">
            {method}
          </li>
        ))}
      </ul>
      <p className="hidden items-center gap-1.5 text-[12px] leading-[1.4] text-[#5b5853] lg:flex">
        <Icon src={lockIcon} />
        Secure payments by Paystack
      </p>
    </section>
  )
}

export default BasketSummary
