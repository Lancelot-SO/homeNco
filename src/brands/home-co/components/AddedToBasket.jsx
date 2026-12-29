import { useEffect, useId } from 'react'
import { Link, useLocation } from 'react-router'
import checkIcon from '../assets/icons/basket-added-check-white-14.svg'
import whatsappIcon from '../assets/icons/basket-whatsapp-green-18.svg'
import closeIcon from '../assets/icons/close-19.svg'
import { basketTotals, formatMoney, goesWellWith, lineDetail, orderWhatsAppLink } from '../data/basket'
import { formatPrice } from '../data/home'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'
import Dialog, { Grabber } from './Dialog'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const button = `flex w-full items-center justify-center rounded-[10px] px-5 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors ${focusRing}`
const thumb = 'relative shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5]'

// "Added to your basket" panel: a bottom sheet on mobile, a drawer on the right from `lg`.
// Opens whenever something is added to the basket, except on the basket page itself.
function AddedToBasket() {
  const { items, promo, lastAdded, addItem, dismissLastAdded } = useCart()
  const { pathname } = useLocation()
  const titleId = useId()
  const onBasketPage = pathname === '/cart'

  // Going to another page closes the panel.
  useEffect(() => {
    dismissLastAdded()
  }, [pathname, dismissLastAdded])

  // On the basket page the list itself shows what was added.
  useEffect(() => {
    if (lastAdded && onBasketPage) dismissLastAdded()
  }, [lastAdded, onBasketPage, dismissLastAdded])

  if (!lastAdded || onBasketPage) return null

  const totals = basketTotals({ items, promo })
  const detail = lineDetail(lastAdded)
  const inBasket = new Set(items.map((item) => item.slug))
  const suggestions = goesWellWith.filter((product) => !inBasket.has(product.slug)).slice(0, 2)

  return (
    <Dialog
      onClose={dismissLastAdded}
      labelledBy={titleId}
      className="rounded-t-[20px] shadow-[0_-6px_24px_0_#0000001f] lg:fixed lg:inset-y-0 lg:right-0 lg:max-h-none! lg:w-[440px] lg:rounded-none! lg:shadow-[-8px_0_32px_0_#0000001f]!"
    >
      <div className="flex flex-col gap-3 px-5 pt-2.5 pb-7 lg:p-7">
        <Grabber />
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="flex items-center gap-2 text-[18px] leading-[normal] font-semibold text-[#111]">
              <span className="flex size-[22px] items-center justify-center rounded-full bg-[#027a48]">
                <Icon src={checkIcon} />
              </span>
              Added to your basket
            </h2>
            <button type="button" aria-label="Close" onClick={dismissLastAdded} className={`-m-1.5 rounded-[6px] p-1.5 ${focusRing}`}>
              <Icon src={closeIcon} />
            </button>
          </div>

          <div className="flex items-center gap-[14px]">
            <div className={`${thumb} size-[72px]`}>
              <img src={lastAdded.image} alt="" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-1 leading-[normal]">
              <p className="text-[15px] font-semibold text-[#111]">{detail.name}</p>
              <p className="text-[13px] text-[#6b6b6b]">{[...detail.shortAttributes, `Qty ${lastAdded.quantity}`].join(' · ')}</p>
            </div>
            <p className="shrink-0 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-[#111]">{formatPrice(lastAdded.price * lastAdded.quantity)}</p>
          </div>

          <div className="flex flex-col gap-2 rounded-[10px] bg-[#edf7f0] p-[14px]">
            <p className="text-[13px] leading-[normal] font-medium text-[#027a48]">
              {totals.freeDelivery ? 'You’ve unlocked free delivery in Accra' : `Add ${formatMoney(totals.toFreeDelivery)} more for free delivery in Accra`}
            </p>
            <div
              role="progressbar"
              aria-label="Progress towards free delivery"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(totals.deliveryProgress * 100)}
              className="h-1 w-full overflow-hidden rounded-[2px] bg-[#027a48]/20"
            >
              <div className="h-full rounded-[2px] bg-[#027a48]" style={{ width: `${totals.deliveryProgress * 100}%` }} />
            </div>
          </div>

          <p className="flex items-start justify-between gap-4 leading-[normal] whitespace-nowrap">
            <span className="text-[14px] text-[#4a4a4a]">
              Basket subtotal · {totals.count} {totals.count === 1 ? 'item' : 'items'}
            </span>
            <span className="text-[16px] font-bold text-[#111]">{formatMoney(totals.subtotal)}</span>
          </p>

          <Link to="/checkout/start" className={`${button} bg-brand py-[14px] text-white hover:bg-[#5a2410]`}>
            Checkout securely
          </Link>
          <a
            href={orderWhatsAppLink({ items, promo })}
            target="_blank"
            rel="noreferrer"
            className={`${button} h-12 gap-2.5 border-[1.5px] border-[#1daa61] bg-white text-[#1daa61] hover:bg-[#edf7f0]`}
          >
            <Icon src={whatsappIcon} />
            Send order on WhatsApp
          </a>
          <Link to="/cart" className={`${button} border border-[#111] bg-white py-[14px] text-[#111] hover:bg-[#f5f5f5]`}>
            View basket
          </Link>

          {suggestions.length > 0 && (
            <section aria-labelledby={`${titleId}-suggestions`} className="hidden flex-col gap-5 lg:flex">
              <div className="h-px w-full bg-line" />
              <h3 id={`${titleId}-suggestions`} className="text-[15px] leading-[normal] font-semibold text-[#111]">
                Goes well with
              </h3>
              <ul className="flex flex-col gap-5">
                {suggestions.map((product) => (
                  <li key={product.slug} className="flex items-center gap-3">
                    <div className={`${thumb} size-14`}>
                      <img src={product.image} alt="" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[normal]">
                      <Link to={`/products/${product.slug}`} className="text-[14px] font-medium text-[#111] hover:text-brand">
                        {product.name}
                      </Link>
                      <p className="text-[13px] text-[#6b6b6b]">{formatPrice(product.price)}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Add ${product.name} to basket`}
                      onClick={() => addItem(product)}
                      className={`shrink-0 rounded-[10px] border border-line px-[14px] py-2 text-[13px] leading-[normal] font-semibold text-[#111] transition-colors hover:border-[#111] ${focusRing}`}
                    >
                      + Add
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Dialog>
  )
}

export default AddedToBasket
