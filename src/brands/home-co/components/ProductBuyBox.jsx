import { Link } from 'react-router'
import arrowRight from '../assets/icons/product-arrow-right-14.svg'
import chatIcon from '../assets/icons/product-chat-white-18.svg'
import chatIconMobile from '../assets/icons/product-m-chat-white-20.svg'
import plusIconMobile from '../assets/icons/product-m-plus-14.svg'
import minusIcon from '../assets/icons/product-minus-14.svg'
import plusIcon from '../assets/icons/product-plus-14.svg'
import { formatPrice } from '../data/home'
import { savingPercent } from '../data/products'
import { whatsappNumber } from '../data/storeDetails'
import Icon from '../../../shared/components/Icon'

const maxQuantity = 10
const stepButton = 'rounded-md p-1 transition-colors hover:bg-[#f5f5f5] disabled:opacity-40 disabled:hover:bg-transparent'
const wideButton =
  'flex w-full items-center justify-between rounded-[10px] bg-[#1f1d1a] px-6 py-[14px] text-left whitespace-nowrap text-white transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const whatsAppLink = (product) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello HOME & CO., I'd like to order the ${product.name}.`)}`

// Desktop price bar with quantity, "Buy now", "Add to basket" and "Order on WhatsApp".
// Out-of-stock products get a single "Notify me" button instead.
export function ProductBuyBox({ product, quantity, onQuantity, added, onAdd, notifyOpen, onNotify }) {
  const outOfStock = !product.inStock
  const saving = savingPercent(product)

  return (
    <div className="hidden flex-col gap-3 lg:flex">
      <div className="flex items-center gap-3 rounded-xl border border-line bg-white py-[14px] pr-[14px] pl-6">
        <p className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
          <span className={`text-[32px] leading-none font-bold tracking-[-0.02em] ${outOfStock ? 'text-[#6b6b6b]' : 'text-[#1f1d1a]'}`}>{formatPrice(product.price)}</span>
          {saving !== null && (
            <span className="text-[12px] leading-[1.4] text-[#5b5853]">
              <span className="sr-only">Was </span>
              {formatPrice(product.oldPrice)} · save {saving}%
            </span>
          )}
        </p>
        <div role="group" aria-label="Quantity" className="flex items-center gap-2.5 px-2 py-1.5">
          <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => onQuantity(quantity - 1)} className={stepButton}>
            <Icon src={minusIcon} />
          </button>
          <span aria-live="polite" className="min-w-[10px] text-center text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">
            {quantity}
          </span>
          <button type="button" aria-label="Increase quantity" disabled={quantity >= maxQuantity} onClick={() => onQuantity(quantity + 1)} className={stepButton}>
            <Icon src={plusIcon} />
          </button>
        </div>
        {!outOfStock && (
          <Link to="/checkout/start" onClick={onAdd} className="flex items-center gap-2.5 rounded-[10px] bg-white py-3 pr-[18px] pl-5 text-[14px] leading-none font-semibold whitespace-nowrap text-[#1f1d1a] transition-colors hover:bg-[#f5f5f5]">
            Buy now
            <Icon src={arrowRight} />
          </Link>
        )}
      </div>

      {outOfStock ? (
        <button type="button" aria-expanded={notifyOpen} aria-controls="product-notify" onClick={onNotify} className={wideButton}>
          <span className="text-[14px] leading-none font-semibold">Notify me when it’s back</span>
          <span className="text-[12px] leading-[1.4]">Pay with MoMo · Telecel · AT · Card</span>
        </button>
      ) : (
        <>
          <button type="button" onClick={onAdd} className={wideButton}>
            <span className="text-[14px] leading-none font-semibold" aria-live="polite">
              {added ? 'Added to basket' : 'Add to basket'}
            </span>
            <span className="text-[12px] leading-[1.4]">Pay with MoMo · Telecel · AT · Card</span>
          </button>
          <a
            href={whatsAppLink(product)}
            target="_blank"
            rel="noreferrer"
            className="flex h-[45px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-[#1daa61] px-5 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#17924f]"
          >
            <Icon src={chatIcon} />
            Order on WhatsApp
          </a>
        </>
      )}
    </div>
  )
}

// Mobile buy bar pinned to the bottom of the screen.
export function ProductStickyBar({ product, added, onAdd, onNotify }) {
  const outOfStock = !product.inStock
  const saving = savingPercent(product)

  return (
    <div className="fixed inset-x-4 bottom-4 z-30 flex items-center gap-2.5 rounded-[10px] border border-line bg-white py-2 pr-2 pl-[18px] lg:hidden">
      <p className="flex min-w-0 flex-1 flex-col whitespace-nowrap">
        <span className="text-[20px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatPrice(product.price)}</span>
        {saving !== null && (
          <span className="text-[12px] leading-[1.4] text-[#5b5853]">
            <span className="sr-only">Was </span>
            {formatPrice(product.oldPrice)} · −{saving}%
          </span>
        )}
      </p>
      {!outOfStock && (
        <a href={whatsAppLink(product)} target="_blank" rel="noreferrer" aria-label="Order on WhatsApp" className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#1daa61]">
          <Icon src={chatIconMobile} />
        </a>
      )}
      <button
        type="button"
        onClick={outOfStock ? onNotify : onAdd}
        className="flex shrink-0 items-center gap-2 rounded-[10px] bg-brand py-1.5 pr-1.5 pl-[18px] text-[14px] leading-none font-semibold whitespace-nowrap text-white"
      >
        <span aria-live="polite">{outOfStock ? 'Notify me' : added ? 'Added' : 'Add to basket'}</span>
        <span className="flex size-8 items-center justify-center rounded-full bg-white">
          <Icon src={plusIconMobile} />
        </span>
      </button>
    </div>
  )
}
