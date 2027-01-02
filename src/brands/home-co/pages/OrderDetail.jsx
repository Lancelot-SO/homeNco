import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import CancelOrderDialog from '../components/CancelOrderDialog'
import MobilePageBar from '../components/MobilePageBar'
import OrderDetailProgress from '../components/OrderDetailProgress'
import OrderHistoryStatus from '../components/OrderHistoryStatus'
import { card, primaryButton, secondaryButton, textLink, wideDangerButton, widePrimaryButton, wideSecondaryButton } from '../components/orderHistoryStyles'
import { formatMoney, lineDetail, whatsappNumber } from '../data/basket'
import { getDeliveryOption } from '../data/checkout'
import { formatPrice } from '../data/home'
import {
  arrivalLabel,
  canCancel,
  cancellationReasonLabel,
  displayStatus,
  isInProgress,
  itemCount,
  itemCountLabel,
  longDate,
  orderStatuses,
  returnDeadline,
  shortDate,
  timeOfDay,
} from '../data/orderHistory'
import { isPaid, orderLineSpec, orderTotals, paymentLabel } from '../data/orders'
import { useOrders } from '../orders/orders'
import { useCart } from '../../../shared/context/cart'

const badges = { momo: 'MOMO', card: 'CARD', bank: 'BANK', ussd: 'USSD' }

function SummaryRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[14px] leading-[1.5] whitespace-nowrap">
      <dt className="text-[#4a4a4a]">{label}</dt>
      <dd className="font-medium text-[#111]">{children}</dd>
    </div>
  )
}

function NotFound({ id }) {
  return (
    <>
      <MobilePageBar title="Order" backTo="/orders" />
      <div className="flex flex-col items-start gap-3 px-4 pt-6 pb-16 lg:gap-4 lg:px-14 lg:pt-16 lg:pb-32">
        <h1 className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.02em]">We couldn’t find that order</h1>
        <p className="max-w-[520px] text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">
          There’s no order {id ? `“${id}” ` : ''}on this account. Check the number in your confirmation message, or look it up another way.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/orders" className={primaryButton}>
            Your orders
          </Link>
          <Link to="/track-order" className={secondaryButton}>
            Track an order
          </Link>
        </div>
      </div>
    </>
  )
}

// One order: where it is, what was in it, what it cost and what can still be done with it.
function OrderDetail() {
  const { id } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const { getOrder, getOrderReturn } = useOrders()
  const { addItem } = useCart()
  const order = getOrder(id)
  // `?cancel=1` opens the cancel dialog straight away (when the order can still be cancelled).
  const [cancelling, setCancelling] = useState(() => searchParams.get('cancel') === '1')

  if (!order) return <NotFound id={id} />

  const orderReturn = getOrderReturn(order.id)
  const status = displayStatus(order, orderReturn)
  const cancelled = order.status === 'cancelled'
  const cancellable = canCancel(order)
  // Nothing left to track once an order is delivered or cancelled: the main action becomes "Buy again".
  const finished = !isInProgress(order)
  const totals = orderTotals(order)
  const paid = isPaid(order)
  const { contact, delivery, payment } = order.details
  const address = [[delivery.address, delivery.city, delivery.region].filter(Boolean).join(', '), delivery.gps].filter(Boolean).join(' · ')
  const deliveryName = getDeliveryOption(delivery.method, totals.subtotal)?.name ?? 'Standard'
  const deadline = cancelled ? null : returnDeadline(order)
  const paidAt = order.events?.payment
  const paymentNote = [order.paymentRef && `Paystack ref ${order.paymentRef}`, paidAt && `${shortDate(paidAt)}, ${timeOfDay(paidAt)}`].filter(Boolean).join(' · ')
  const refundNote = paid ? `Refund: ${formatMoney(totals.total)} to ${paymentLabel(payment)}. Usually within 24 hours.` : 'No payment was taken for this order.'
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hi HOME & CO., I need help with order ${order.id}.`)}`
  const trackTo = `/track-order?order=${order.id}`

  const closeCancel = () => {
    setCancelling(false)
    if (searchParams.has('cancel')) {
      const next = new URLSearchParams(searchParams)
      next.delete('cancel')
      setSearchParams(next, { replace: true })
    }
  }
  const buyAgain = (items) => items.forEach((item) => addItem(item, { quantity: item.quantity, option: item.option }))
  const printInvoice = () => window.print()

  // A link to the return once one exists; "Start a return" only after delivery, when there is something to send back.
  const returnAction = (className) => {
    if (cancelled) return null
    if (!orderReturn && order.status !== 'delivered') return null
    return orderReturn ? (
      <Link to={`/returns/${orderReturn.id}`} className={className}>
        View return {orderReturn.id}
      </Link>
    ) : (
      <Link to={`/orders/${order.id}/return`} className={className}>
        Start a return
      </Link>
    )
  }

  return (
    <>
      <MobilePageBar title={order.id} backTo="/orders" />
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <header className="hidden items-center gap-3 lg:flex">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
              Account /{' '}
              <Link to="/orders" className="hover:text-[#111] hover:underline">
                Orders
              </Link>{' '}
              / <span aria-current="page">{order.id}</span>
            </nav>
            <div className="flex items-center gap-[14px]">
              <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap text-[#111]">Order {order.id}</h1>
              <OrderHistoryStatus status={status} size="large" />
            </div>
            <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">
              Placed {longDate(order.placedAt)} at {timeOfDay(order.placedAt)} · {itemCountLabel(order)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5 print:hidden">
            <button type="button" onClick={printInvoice} className={wideSecondaryButton}>
              Download invoice
            </button>
            {finished ? (
              <button type="button" onClick={() => buyAgain(order.items)} className={widePrimaryButton}>
                Buy again
              </button>
            ) : (
              <Link to={trackTo} className={widePrimaryButton}>
                Track order
              </Link>
            )}
          </div>
        </header>

        {/* Mobile: the status card and main action replace the heading and progress bars. */}
        <section aria-label="Order status" className="flex flex-col gap-1.5 rounded-[14px] bg-[#111] p-5 lg:hidden">
          <h1 className="sr-only">Order {order.id}</h1>
          <p className="text-[13px] leading-[1.5] font-medium text-white">{orderStatuses[status]?.label}</p>
          <p className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-white">{arrivalLabel(order)}</p>
          <p className="text-[13px] leading-[1.5] text-[#b3b3b3]">{[`Placed ${shortDate(order.placedAt)}`, !cancelled && order.rider && `Rider: ${order.rider.name}`].filter(Boolean).join(' · ')}</p>
        </section>
        {finished ? (
          <button type="button" onClick={() => buyAgain(order.items)} className={`${widePrimaryButton} lg:hidden`}>
            Buy again
          </button>
        ) : (
          <Link to={trackTo} className={`${widePrimaryButton} lg:hidden`}>
            {order.status === 'out-for-delivery' ? 'Track live' : 'Track order'}
          </Link>
        )}

        <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-col gap-[18px] lg:flex-1 lg:gap-6">
            {cancelled ? (
              <section aria-labelledby="order-cancelled-title" className="flex flex-col gap-1.5 rounded-[14px] bg-[#fef3f2] p-4 leading-[1.5] lg:p-6">
                <h2 id="order-cancelled-title" className="text-[17px] font-semibold text-sale lg:text-[18px]">
                  This order was cancelled
                </h2>
                <p className="text-[14px] text-[#4a4a4a]">
                  {[order.cancellation?.at && `Cancelled ${shortDate(order.cancellation.at)}`, order.cancellation?.reason && `Reason: ${cancellationReasonLabel(order.cancellation.reason)}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {order.cancellation?.note && <p className="text-[14px] text-[#4a4a4a]">“{order.cancellation.note}”</p>}
                <p className="text-[14px] font-medium text-[#111]">{refundNote} We’ll confirm on WhatsApp.</p>
              </section>
            ) : (
              <OrderDetailProgress order={order} />
            )}

            <section aria-labelledby="order-items-title" className="flex flex-col gap-3 lg:gap-0 lg:rounded-[14px] lg:border lg:border-line lg:p-6">
              <h2 id="order-items-title" className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[18px]">
                Items ({itemCount(order)})
              </h2>
              <ul className="flex flex-col gap-3 lg:gap-0">
                {order.items.map((item) => {
                  const detail = lineDetail(item)
                  return (
                    <li key={item.key} className="flex items-center gap-3 lg:gap-4 lg:border-t lg:border-line lg:py-4">
                      <img src={item.image} alt="" loading="lazy" className="size-[60px] shrink-0 rounded-[10px] bg-[#f5f5f5] object-cover lg:size-[72px] lg:rounded-[14px]" />
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5] lg:gap-1">
                        <Link to={item.to ?? `/products/${item.slug}`} className={`${textLink} self-start text-[14px] lg:text-[16px]`}>
                          <span className="lg:hidden">{detail.shortName}</span>
                          <span className="hidden lg:inline">{detail.name}</span>
                        </Link>
                        <p className="text-[12px] text-[#6b6b6b] lg:hidden">{[...detail.shortAttributes.slice(0, 1), `Qty ${item.quantity}`].join(' · ')}</p>
                        <p className="hidden text-[13px] text-[#6b6b6b] lg:block">{orderLineSpec(item)}</p>
                        {deadline && <p className="hidden text-[12px] font-medium text-[#4a4a4a] lg:block">Return or exchange until {deadline}</p>}
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5 leading-[1.5] font-semibold whitespace-nowrap text-[#111]">
                        <p className="text-[14px] lg:hidden">{formatPrice(item.price * item.quantity)}</p>
                        <p className="hidden text-[16px] lg:block">{formatMoney(item.price * item.quantity)}</p>
                        <button type="button" onClick={() => buyAgain([item])} aria-label={`Buy ${item.name} again`} className={`${textLink} hidden text-[13px] lg:block print:hidden`}>
                          Buy again
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </section>

            {/* Desktop: address and delivery method side by side. Mobile shows the address card further down. */}
            <section aria-label="Delivery" className={`${card} hidden gap-6 p-6 leading-[1.5] lg:flex`}>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h2 className="text-[13px] font-medium text-[#6b6b6b]">Delivery address</h2>
                <p className="text-[15px] font-semibold text-[#111]">{[contact.name, contact.phone].filter(Boolean).join(' · ')}</p>
                <p className="max-w-[320px] text-[14px] text-[#4a4a4a]">{address}</p>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <h2 className="text-[13px] font-medium text-[#6b6b6b]">Delivery method</h2>
                <p className="text-[15px] font-semibold text-[#111]">
                  {deliveryName} · {totals.delivery > 0 ? formatMoney(totals.delivery) : 'Free'}
                </p>
                {order.rider && !cancelled && <p className="text-[14px] text-[#4a4a4a]">Rider: {[order.rider.name, order.rider.vehicle].filter(Boolean).join(' · ')}</p>}
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-[18px] lg:w-[420px] lg:shrink-0 lg:gap-6">
            <section aria-labelledby="payment-summary-title" className="flex flex-col gap-2.5 rounded-[12px] border border-line bg-white p-4 lg:gap-3 lg:p-6">
              <h2 id="payment-summary-title" className="sr-only text-[18px] leading-[1.5] font-semibold text-[#111] lg:not-sr-only">
                Payment summary
              </h2>
              <dl className="flex flex-col gap-2.5 lg:gap-3">
                <SummaryRow
                  label={
                    <>
                      Subtotal<span className="hidden lg:inline"> ({itemCountLabel(order)})</span>
                    </>
                  }
                >
                  {formatMoney(totals.subtotal)}
                </SummaryRow>
                {totals.discount > 0 && <SummaryRow label={order.promo?.code ? `Discount · ${order.promo.code}` : 'Discount'}>− {formatMoney(totals.discount)}</SummaryRow>}
                <SummaryRow label="Delivery">{totals.delivery > 0 ? formatMoney(totals.delivery) : 'Free'}</SummaryRow>
                {totals.credit > 0 && <SummaryRow label="Store credit">− {formatMoney(totals.credit)}</SummaryRow>}
                <div aria-hidden className="hidden h-px bg-line lg:block" />
                <div className="flex items-start justify-between gap-3 leading-[1.5] whitespace-nowrap text-[#111]">
                  <dt className="text-[15px] font-semibold lg:text-[16px]">{paid ? 'Total paid' : 'Total due'}</dt>
                  <dd className="text-[17px] font-bold lg:text-[20px]">{formatMoney(totals.total)}</dd>
                </div>
              </dl>
              <p className="text-[12px] leading-[1.5] text-[#6b6b6b] lg:hidden">{paymentLabel(payment)}</p>
            </section>

            <section aria-labelledby="paid-with-title" className={`${card} hidden flex-col items-start gap-2 p-6 leading-[1.5] lg:flex`}>
              <h2 id="paid-with-title" className="text-[13px] font-medium text-[#6b6b6b]">
                {paid ? 'Paid with' : 'Paying with'}
              </h2>
              <div className="flex items-center gap-2.5">
                {badges[payment.method] && <span className="rounded-[10px] bg-brand px-2.5 py-[5px] text-[12px] font-semibold text-white">{badges[payment.method]}</span>}
                <p className="text-[15px] font-semibold text-[#111]">{paymentLabel(payment)}</p>
              </div>
              {paymentNote && <p className="text-[13px] text-[#6b6b6b]">{paymentNote}</p>}
            </section>

            <section aria-labelledby="delivering-to-title" className={`${card} flex flex-col gap-1 p-4 leading-[1.5] lg:hidden`}>
              <h2 id="delivering-to-title" className="text-[12px] font-medium text-[#6b6b6b]">
                {cancelled ? 'Delivery address' : order.status === 'delivered' ? 'Delivered to' : 'Delivering to'}
              </h2>
              <p className="text-[14px] text-[#4a4a4a]">{address}</p>
            </section>

            <section aria-labelledby="order-help-title" className="flex flex-col gap-[18px] lg:gap-2.5 lg:rounded-[14px] lg:bg-[#edf7f0] lg:p-6 print:hidden">
              <h2 id="order-help-title" className="sr-only text-[17px] leading-[1.5] font-semibold text-[#111] lg:not-sr-only">
                Something not right?
              </h2>
              <p className="hidden text-[14px] leading-[1.5] text-[#4a4a4a] lg:block">
                {cancelled ? 'Changed your mind, or the refund hasn’t arrived? Chat to us on WhatsApp.' : 'Return an item within 7 days of delivery, or chat to us on WhatsApp.'}
              </p>
              <div className="flex flex-col gap-[18px] lg:flex-row lg:flex-wrap lg:gap-2">
                <button type="button" onClick={printInvoice} className={`${wideSecondaryButton} lg:hidden`}>
                  Download invoice
                </button>
                {returnAction(wideSecondaryButton)}
                {cancellable && (
                  <button type="button" onClick={() => setCancelling(true)} className={wideDangerButton}>
                    Cancel order
                  </button>
                )}
                <a href={whatsappLink} target="_blank" rel="noreferrer" className={`${widePrimaryButton} max-lg:border-line max-lg:bg-white max-lg:text-[#111]`}>
                  WhatsApp us
                </a>
              </div>
            </section>
          </div>
        </div>
      </div>

      {cancelling && cancellable && <CancelOrderDialog order={order} onClose={closeCancel} />}
    </>
  )
}

export default OrderDetail
