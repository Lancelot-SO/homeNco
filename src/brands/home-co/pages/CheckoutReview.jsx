import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useCheckout } from '../checkout/checkout'
import { useReferrals } from '../account/referrals'
import CheckoutEmpty from '../components/CheckoutEmpty'
import CheckoutSteps from '../components/CheckoutSteps'
import { CheckoutItemThumb, CheckoutStickyBar, CheckoutSummary } from '../components/CheckoutSummary'
import PaymentDialog from '../components/PaymentDialog'
import {
  cardBrand,
  cardLast4,
  checkoutTotals,
  feeLabel,
  formatMoney,
  getDeliveryOption,
  getPaymentOption,
  isCheckoutValid,
  itemMeta,
  needsApproval,
} from '../data/checkout'
import { formatPrice } from '../data/home'
import { useCart } from '../../../shared/context/cart'

function ReviewCard({ title, editTo, children }) {
  return (
    <section className="flex w-full flex-col gap-1.5 rounded-[12px] border border-line bg-white px-4 py-[14px] lg:px-6 lg:pt-[22px] lg:pb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[#111] lg:text-[18px]">{title}</h2>
        {editTo && (
          <Link to={editTo} className="text-[13px] font-medium text-[#111] hover:underline">
            Edit<span className="sr-only"> {title.toLowerCase()}</span>
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

const strong = 'text-[13px] font-medium text-[#111] lg:text-[14px]'
const plain = 'text-[13px] break-words text-[#4a4a4a] lg:text-[14px]'

// What the payment card says for each method: [headline, what happens next].
const paymentLines = (payment, option, total) => {
  if (payment.method === 'momo') return [`${option.name} · ${payment.momoNumber}`, `You’ll get a prompt on your phone to approve ${formatMoney(total)}.`]
  if (payment.method === 'card') {
    return [`${cardBrand(payment.card.number) ?? 'Card'} ending ${cardLast4(payment.card.number)}`, 'Your bank may ask for a one-time code (3-D Secure).']
  }
  if (payment.method === 'cod') return [option.name, `Have ${formatMoney(total)} ready for the rider, in cash or by MoMo.`]
  if (payment.method === 'bank') return [option.name, `We’ll show a one-time account number for ${formatMoney(total)} once you place the order.`]
  return [option.name, `We’ll show the short code to dial for ${formatMoney(total)} once you place the order.`]
}

// "3.11 Review order": a read-only summary of the checkout details with the button that takes payment.
function CheckoutReview() {
  const navigate = useNavigate()
  const { items, count, promo, subtotal } = useCart()
  const { details, completeOrder } = useCheckout()
  const [paying, setPaying] = useState(false)
  // Completing the order empties the basket and the details; this keeps the guards below quiet while the page leaves.
  const [placed, setPlaced] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  // Store credit comes off the total: keep it loaded for the signed-in shopper.
  useReferrals()

  if (placed) return null
  if (items.length === 0) return <CheckoutEmpty />
  if (!isCheckoutValid(details)) return <Navigate to="/checkout" replace />

  const { contact, delivery, payment } = details
  const deliveryOption = getDeliveryOption(delivery.method, subtotal)
  const paymentOption = getPaymentOption(payment)
  const totals = checkoutTotals({ items, promo, fee: deliveryOption.fee })
  const [paymentTitle, paymentNote] = paymentLines(payment, paymentOption, totals.total)

  const finish = async () => {
    if (busy) return
    setPaying(false)
    setBusy(true)
    setProblem('')
    try {
      await completeOrder({ total: totals.total })
      setPlaced(true)
      navigate('/checkout/confirmation')
    } catch (failure) {
      setBusy(false)
      setProblem(failure.message)
      window.scrollTo({ top: 0 })
    }
  }
  const placeOrder = () => {
    if (busy) return
    if (needsApproval(payment)) setPaying(true)
    else finish()
  }

  return (
    <>
      <CheckoutSteps title="Review your order" />
      <div className="mx-auto flex max-w-[1728px] items-start gap-4 px-3 pt-3 pb-[140px] lg:px-14 lg:pt-10 lg:pb-24">
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 lg:gap-3">
          {problem && (
            <p role="alert" className="rounded-[12px] bg-[#fcf0ed] px-4 py-3 text-[14px] leading-[1.5] text-sale">
              We couldn’t place your order. {problem}{' '}
              <Link to="/cart" className="font-semibold underline">
                Go to basket
              </Link>
            </p>
          )}
          <ReviewCard title="Contact" editTo="/checkout#contact">
            <p className={plain}>{[contact.email, contact.phone].filter(Boolean).join(' · ')}</p>
            {contact.whatsappUpdates && <p className="hidden text-[14px] text-[#6b6b6b] lg:block">Order updates on WhatsApp</p>}
          </ReviewCard>

          <ReviewCard title="Delivery address" editTo="/checkout#address">
            <p className={`hidden lg:block ${plain}`}>{contact.name}</p>
            <p className={plain}>
              {[[delivery.address, delivery.city, delivery.region].filter(Boolean).join(', '), delivery.gps].filter(Boolean).join(' · ')}
            </p>
          </ReviewCard>

          <ReviewCard title="Delivery" editTo="/checkout#delivery">
            <p className={strong}>
              {deliveryOption.label} · {feeLabel(deliveryOption.fee)}
            </p>
            <p className={plain}>
              {deliveryOption.arrival}
              <span className="hidden lg:inline"> We’ll WhatsApp you the rider’s details on the day.</span>
            </p>
          </ReviewCard>

          <ReviewCard title="Payment" editTo="/checkout#payment">
            <p className={strong}>{paymentTitle}</p>
            <p className={plain}>{paymentNote}</p>
          </ReviewCard>

          <section className="flex w-full flex-col gap-[14px] rounded-[12px] border border-line bg-white px-4 py-[14px] lg:px-6 lg:pt-[22px] lg:pb-6">
            <h2 className="text-[16px] font-semibold text-[#111] lg:text-[18px]">Items ({count})</h2>
            <ul className="flex flex-col gap-[14px]">
              {items.map((item) => (
                <li key={item.key} className="flex items-center gap-3">
                  <CheckoutItemThumb item={item} className="size-12 rounded-[8px] lg:size-14" />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-[14px] font-medium text-[#111]">{item.name}</p>
                    <p className="text-[12px] text-[#6b6b6b]">{itemMeta(item)}</p>
                  </div>
                  <p className="text-[14px] font-semibold whitespace-nowrap text-[#111]">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>

          <p className="px-1 text-[12px] leading-[1.4] text-[#5b5853] lg:hidden">By placing your order you agree to our Terms and Returns Policy.</p>
        </div>

        <CheckoutSummary
          items={items}
          promo={promo}
          totals={totals}
          deliveryLabel={deliveryOption.label}
          action={{ label: busy ? 'Placing your order…' : `Place order · ${formatMoney(totals.total)}`, onClick: placeOrder }}
          terms="By placing your order you agree to our Terms and Returns Policy."
        />
        <CheckoutStickyBar totals={totals} action={{ label: busy ? 'Placing…' : 'Place order', onClick: placeOrder }} />
      </div>

      <PaymentDialog
        open={paying}
        method={payment.method === 'card' ? 'card' : 'momo'}
        amount={totals.total}
        onClose={() => setPaying(false)}
        onSuccess={finish}
        onFailure={(reason) => {
          setPaying(false)
          navigate('/checkout/failed', { state: { reason } })
        }}
      />
    </>
  )
}

export default CheckoutReview
