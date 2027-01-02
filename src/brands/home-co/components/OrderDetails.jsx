import receiptChevron from '../assets/icons/order-receipt-chevron-12.svg'
import { formatMoney } from '../data/basket'
import { deliveryDate, deliveryLabel, isPaid, orderTotals, paymentLabel } from '../data/orders'
import Icon from '../../../shared/components/Icon'
import { secondaryButton } from './overlayStyles'

// Label over value. Mobile draws each as a ruled row; desktop as a compact pair.
function Info({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-line py-[14px] lg:gap-[3px] lg:border-0 lg:py-0">
      <dt className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[12px] lg:leading-[1.4] lg:font-normal lg:text-[#5b5853]">{label}</dt>
      <dd className="text-[13px] leading-[normal] text-[#6b6b6b] lg:leading-[1.45] lg:text-[#1f1d1a]">{children}</dd>
    </div>
  )
}

function Amount({ label, saving = false, children }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line py-[14px] whitespace-nowrap lg:items-start lg:border-0 lg:py-0">
      <dt className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[13px] lg:leading-[1.45] lg:font-normal lg:text-[#5b5853]">{label}</dt>
      <dd className={`text-[14px] leading-[normal] font-semibold text-[#111] lg:text-[13px] lg:leading-[1.45] lg:font-normal ${saving ? 'lg:text-[#027a48]' : 'lg:text-[#1f1d1a]'}`}>{children}</dd>
    </div>
  )
}

// Where the order is going, how it was paid and what it cost. The receipt is the browser's print
// dialog (save as PDF) until real receipts exist.
function OrderDetails({ order }) {
  const { contact, delivery, payment } = order.details
  const totals = orderTotals(order)
  const address = [[delivery.address, delivery.city, delivery.region].filter(Boolean).join(', '), delivery.gps].filter(Boolean).join(' · ')
  const printReceipt = () => window.print()

  return (
    <>
      <section aria-labelledby="order-details-title" className="flex flex-col rounded-[12px] border border-line p-4 lg:gap-[14px] lg:rounded-[14px] lg:border-[#e7e5e1] lg:px-6 lg:py-[22px]">
        <h2 id="order-details-title" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[22px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
          Order details
        </h2>
        <dl className="flex flex-col lg:gap-[14px]">
          <Info label="Delivering to">{[contact.name, address].filter(Boolean).join(' · ') || '—'}</Info>
          <Info label="Delivery">
            {deliveryLabel(order, totals.delivery)} · {deliveryDate(order)}
          </Info>
          <Info label="Payment">{paymentLabel(payment)}</Info>
          <div aria-hidden className="hidden h-px bg-[#e7e5e1] lg:block" />
          <Amount label="Subtotal">{formatMoney(totals.subtotal)}</Amount>
          {totals.discount > 0 && (
            <Amount label={order.promo?.code ? `Discount · ${order.promo.code}` : 'Discount'} saving>
              − {formatMoney(totals.discount)}
            </Amount>
          )}
          <Amount label="Delivery" saving={totals.delivery === 0}>
            {totals.delivery > 0 ? formatMoney(totals.delivery) : 'Free'}
          </Amount>
          {totals.credit > 0 && (
            <Amount label="Store credit" saving>
              − {formatMoney(totals.credit)}
            </Amount>
          )}
          <div className="flex items-center justify-between gap-3 border-b border-line py-[14px] whitespace-nowrap lg:border-0 lg:py-0">
            <dt className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[14px] lg:leading-[1.5] lg:font-normal lg:text-[#5b5853]">{isPaid(order) ? 'Total paid' : 'Total due'}</dt>
            <dd className="text-[14px] leading-[normal] font-semibold text-[#111] lg:text-[30px] lg:leading-none lg:font-bold lg:tracking-[-0.02em] lg:text-[#1f1d1a]">{formatMoney(totals.total)}</dd>
          </div>
        </dl>
        <button type="button" onClick={printReceipt} className="hidden items-center gap-1.5 self-start rounded-[4px] text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex">
          Download receipt (PDF)
          <Icon src={receiptChevron} />
        </button>
      </section>
      <button type="button" onClick={printReceipt} className={`${secondaryButton} w-full lg:hidden`}>
        Download receipt (PDF)
      </button>
    </>
  )
}

export default OrderDetails
