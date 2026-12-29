import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import arrowLeft from '../assets/icons/basket-arrow-left-12.svg'
import arrowRightMobile from '../assets/icons/basket-m-arrow-right-12.svg'
import whatsappMobileIcon from '../assets/icons/basket-m-whatsapp-white-20.svg'
import arrowRight from '../assets/icons/product-arrow-right-12.svg'
import BasketDelivery from '../components/BasketDelivery'
import BasketEmpty from '../components/BasketEmpty'
import BasketLine from '../components/BasketLine'
import BasketSummary from '../components/BasketSummary'
import MobilePageBar from '../components/MobilePageBar'
import StoreProductCard from '../components/StoreProductCard'
import { basketTotals, formatMoney, oftenBoughtTogether, orderWhatsAppLink, whatsappDisplay, whatsappNumber } from '../data/basket'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const steps = ['Basket', 'Delivery & payment', 'Confirmation']

// Where the shopper is in the purchase; the basket is always step one.
function CheckoutSteps() {
  return (
    <ol aria-label="Checkout steps" className="flex gap-1 rounded-[10px] bg-[#f5f5f5] p-1">
      {steps.map((step, index) => {
        const current = index === 0
        return (
          <li
            key={step}
            aria-current={current ? 'step' : undefined}
            className={`flex items-center gap-2 rounded-[10px] py-2 pr-4 pl-[14px] text-[14px] leading-[1.4] font-medium whitespace-nowrap ${current ? 'bg-brand text-white' : 'text-[#7a7772]'}`}
          >
            <span className={`flex size-5 items-center justify-center rounded-full text-[12px] font-normal ${current ? 'bg-[#e3a400] text-[#1f1d1a]' : 'bg-white text-[#7a7772]'}`}>{index + 1}</span>
            {step}
          </li>
        )
      })}
    </ol>
  )
}

// Basket page. `?empty=1` previews the empty state without clearing the stored basket.
function Cart() {
  const { items, promo, updateQuantity, removeItem } = useCart()
  const [searchParams] = useSearchParams()
  const [saved, setSaved] = useState(() => new Set())

  const previewEmpty = searchParams.get('empty') === '1'
  const lines = previewEmpty ? [] : items
  const totals = basketTotals({ items: lines, promo })

  if (lines.length === 0) {
    return (
      <>
        <MobilePageBar title="Your basket" />
        <BasketEmpty />
      </>
    )
  }

  const whatsAppLink = orderWhatsAppLink({ items: lines, promo })
  const toggleSaved = (key) =>
    setSaved((current) => {
      const next = new Set(current)
      if (!next.delete(key)) next.add(key)
      return next
    })

  return (
    <>
      <MobilePageBar title={`Your basket (${totals.count})`} />

      <div>
        <div className="hidden flex-wrap items-center justify-between gap-4 px-14 pt-10 pb-6 lg:flex">
          <h1 className="flex items-baseline gap-3 text-[40px] leading-[1.12] font-semibold tracking-[-0.015em] whitespace-nowrap text-[#1f1d1a]">
            Your basket
            <span className="text-[24px] leading-none font-medium tracking-normal text-[#7a7772]">
              ({totals.count})<span className="sr-only"> items</span>
            </span>
          </h1>
          <CheckoutSteps />
        </div>
        <h1 className="sr-only lg:hidden">Your basket ({totals.count} items)</h1>

        <div className="flex flex-col lg:flex-row lg:items-start lg:gap-4 lg:px-14 lg:pt-7">
          <div className="flex min-w-0 flex-1 flex-col lg:gap-3">
            <div className="px-4 py-3 lg:p-0">
              <BasketDelivery totals={totals} />
            </div>
            <ul aria-label="Items in your basket" className="flex flex-col gap-2.5 px-3 lg:gap-3 lg:px-0">
              {lines.map((line) => (
                <BasketLine key={line.key} line={line} saved={saved.has(line.key)} onQuantity={updateQuantity} onRemove={removeItem} onToggleSaved={toggleSaved} />
              ))}
            </ul>
            <div className="hidden flex-wrap items-start justify-between gap-x-6 gap-y-2 pt-1 lg:flex">
              <Link to="/shop" className={`flex items-center gap-1.5 rounded-[4px] text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:text-brand ${focusRing}`}>
                <Icon src={arrowLeft} />
                Continue shopping
              </Link>
              <p className="text-[13px] leading-[1.45] text-[#5b5853]">
                Need help?{' '}
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="hover:text-[#1f1d1a] hover:underline">
                  WhatsApp {whatsappDisplay}
                </a>
              </p>
            </div>
          </div>

          <div className="px-3 pt-2.5 lg:w-[420px] lg:shrink-0 lg:p-0">
            <BasketSummary totals={totals} whatsAppLink={whatsAppLink} />
            <Link to="/shop" className={`mt-4 flex items-center justify-center gap-1.5 rounded-[4px] py-1 text-[14px] leading-[1.4] font-medium text-[#1f1d1a] lg:hidden ${focusRing}`}>
              <Icon src={arrowLeft} />
              Continue shopping
            </Link>
          </div>
        </div>

        {oftenBoughtTogether.length > 0 && (
          <section aria-labelledby="basket-together-title" className="hidden flex-col gap-6 px-6 pt-14 md:flex lg:px-14 lg:pt-[88px] lg:pb-7">
            <div className="flex items-center justify-between gap-4">
              <h2 id="basket-together-title" className="text-[28px] leading-none font-medium tracking-[-0.03em] text-[#1f1d1a] lg:text-[36px]">
                Often bought together
              </h2>
              <Link to="/shop" className={`flex items-center gap-1.5 rounded-[4px] text-[14px] leading-[1.4] font-medium whitespace-nowrap text-[#1f1d1a] hover:text-brand ${focusRing}`}>
                Shop all
                <Icon src={arrowRight} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {oftenBoughtTogether.map((product) => (
                <StoreProductCard key={product.slug} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Mobile: the total and checkout stay in reach at the bottom of the screen until the footer. */}
        <div className="sticky bottom-4 z-30 mx-4 mt-6 mb-4 flex items-center gap-2.5 rounded-[10px] border border-line bg-white py-2 pr-2 pl-[18px] shadow-[0_8px_24px_0_#00000014] lg:hidden">
          <p className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
            <span className="sr-only">Total </span>
            <span className="text-[19px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatMoney(totals.total)}</span>
            {totals.savings > 0 && <span className="text-[12px] leading-[1.4] text-[#027a48]">You save {formatMoney(totals.savings)}</span>}
          </p>
          <a href={whatsAppLink} target="_blank" rel="noreferrer" aria-label="Send order on WhatsApp" className={`flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#1daa61] transition-colors hover:bg-[#178f51] ${focusRing}`}>
            <Icon src={whatsappMobileIcon} />
          </a>
          <Link to="/checkout/start" className={`flex shrink-0 items-center gap-2 rounded-[10px] bg-brand py-1.5 pr-1.5 pl-4 text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#5a2410] ${focusRing}`}>
            Checkout
            <span className="flex size-8 items-center justify-center rounded-full bg-white">
              <Icon src={arrowRightMobile} />
            </span>
          </Link>
        </div>
      </div>
    </>
  )
}

export default Cart
