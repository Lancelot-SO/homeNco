import { Link, useLocation } from 'react-router'
import { useCheckout } from '../checkout/checkout'
import MobilePageBar from '../components/MobilePageBar'
import { formatMoney, lineDetail, whatsappDisplay, whatsappNumber } from '../data/basket'
import { checkoutTotals, getDeliveryOption } from '../data/checkout'
import { commonFailureReasons, failureMessage, paymentShortName } from '../data/orders'
import { useCart } from '../../../shared/context/cart'

const button =
  'inline-flex items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-6 lg:py-[14px] lg:text-[14px] lg:leading-[1.5]'

// Shown when a payment is declined or times out. Nothing has been charged and the basket is untouched,
// so the shopper can retry from the review step. The payment dialog passes `{ reason }` in router state.
function PaymentFailed() {
  const { state } = useLocation()
  const { items, promo, subtotal } = useCart()
  const { details } = useCheckout()
  const { payment, delivery } = details

  const totals = checkoutTotals({ items, promo, fee: getDeliveryOption(delivery.method, subtotal)?.fee ?? 0 })
  const method = paymentShortName(payment)
  const reasons = commonFailureReasons[payment.method] ?? commonFailureReasons.momo

  return (
    <>
      <MobilePageBar title="Payment" />
      <div className="mx-auto flex max-w-[712px] flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-6 lg:pt-[72px] lg:pb-24">
        {/* One pink card holding the buttons on desktop; on mobile the buttons sit under the card. */}
        <section aria-labelledby="payment-failed-title" className="flex flex-col gap-[18px] lg:gap-3 lg:rounded-[14px] lg:bg-[#fcf0ed] lg:p-7">
          <div className="flex flex-col gap-2.5 rounded-[14px] bg-[#fcf0ed] p-5 lg:gap-3 lg:rounded-none lg:bg-transparent lg:p-0">
            <span aria-hidden className="flex size-11 items-center justify-center rounded-[10px] bg-sale text-[20px] leading-[1.5] font-bold text-white lg:size-12 lg:text-[22px]">
              !
            </span>
            <h1 id="payment-failed-title" className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[32px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              Your payment didn’t go through
            </h1>
            <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:max-w-[600px] lg:text-[16px]">
              {failureMessage(state?.reason)} You have not been charged, and your basket is saved.
            </p>
          </div>
          <div className="flex flex-col gap-[18px] lg:flex-row lg:gap-2.5">
            <Link to="/checkout/review" className={`${button} bg-[#111] text-white hover:bg-[#333]`}>
              {method ? `Try ${method} again` : 'Try again'}
            </Link>
            <Link to="/checkout" className={`${button} border border-line bg-white text-[#111] hover:border-[#111]`}>
              Pay another way
            </Link>
          </div>
        </section>

        <section aria-labelledby="payment-failed-reasons" className="order-1 flex flex-col gap-1.5 rounded-[14px] border border-line p-4 lg:order-none lg:gap-2.5 lg:p-6">
          <h2 id="payment-failed-reasons" className="text-[14px] leading-[1.5] font-semibold text-[#111] lg:text-[17px]">
            Common reasons
          </h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-[18px] text-[13px] leading-[1.5] text-[#4a4a4a] lg:gap-2.5 lg:text-[14px]">
            {reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </section>

        {items.length > 0 && (
          <section aria-labelledby="payment-failed-order" className="flex flex-col gap-2.5 rounded-[12px] border border-line p-4 lg:gap-3 lg:p-6">
            <h2 id="payment-failed-order" className="text-[15px] leading-[1.5] font-semibold text-[#111] lg:text-[17px]">
              Your order · not paid
            </h2>
            <ul className="flex flex-col gap-2.5 lg:gap-3">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-2.5 text-[13px] leading-[1.5] lg:gap-3 lg:text-[14px]">
                  <span aria-hidden className="size-10 shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] lg:size-11">
                    <img src={item.image} alt="" className="size-full object-cover mix-blend-multiply" />
                  </span>
                  <span className="min-w-0 flex-1 text-[#4a4a4a]">
                    {lineDetail(item).name}
                    <span className={item.quantity === 1 ? 'hidden lg:inline' : undefined}> × {item.quantity}</span>
                  </span>
                  <span className="font-medium whitespace-nowrap text-[#111]">{formatMoney(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <p className="flex items-start justify-between gap-3 leading-[1.5] whitespace-nowrap text-[#111]">
              <span className="text-[15px] font-semibold lg:text-[16px]">Total due</span>
              <span className="text-[17px] font-bold lg:text-[20px]">{formatMoney(totals.total)}</span>
            </p>
          </section>
        )}

        <p className="order-2 rounded-[14px] bg-[#edf7f0] p-[14px] text-[13px] leading-[1.5] font-medium text-[#027a48] lg:order-none lg:rounded-[10px] lg:p-[18px] lg:text-[14px]">
          Still stuck? WhatsApp{' '}
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
            {whatsappDisplay}
          </a>{' '}
          and we’ll finish the order with you.
        </p>
      </div>
    </>
  )
}

export default PaymentFailed
