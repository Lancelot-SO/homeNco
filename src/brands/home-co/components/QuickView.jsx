import { useId, useState } from 'react'
import { Link } from 'react-router'
import chatIcon from '../assets/icons/chat-white-18.svg'
import closeIcon from '../assets/icons/close-21.svg'
import { formatPrice } from '../data/home'
import { whatsappNumber } from '../data/storeDetails'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'
import Dialog, { Grabber } from './Dialog'

const fallbackText = 'Made for everyday Ghanaian kitchens and homes. Easy to clean and built to last.'
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const stepButton = `flex-1 px-[14px] py-[13px] text-[16px] leading-[1.5] font-medium text-[#111] disabled:text-[#b3b3b3] ${focusRing}`

// Product quick view, opened from a listing card. `product` is a listing product (see data/listings.js);
// `text` and `options` ({ label, values, initial }) are optional.
function QuickView({ product, onClose }) {
  const { addItem } = useCart()
  const titleId = useId()
  const { options } = product
  const [option, setOption] = useState(options?.initial ?? options?.values[0])
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const to = `/products/${product.slug}`
  const { src, large, crop, blend } = product.photo
  const title = option ? `${product.name}, ${option}` : product.name
  const saving = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
  const message = encodeURIComponent(`Hello HOME & CO., I'd like to order ${quantity} × ${title}.`)
  const blendClass = blend ? 'mix-blend-multiply' : ''

  const changeQuantity = (next) => {
    setQuantity(next)
    setAdded(false)
  }

  const addToBasket = () => {
    addItem(product, { quantity, option })
    setAdded(true)
    // Hand over to the "added to basket" panel rather than stacking two dialogs.
    onClose()
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[18px] lg:max-w-[1039px]">
      <div className="flex flex-col gap-4 p-4 pt-3 lg:flex-row lg:items-start lg:gap-8 lg:p-6">
        <Grabber />
        <div className="relative aspect-[460/517] max-h-[300px] w-full shrink overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:h-[517px] lg:max-h-none lg:w-[460px]">
          {large ? (
            <img src={large} alt="" className="absolute inset-0 size-full object-cover" />
          ) : crop ? (
            // Zoomed crop, sized from the tile's height so the photo keeps its proportions.
            <img src={src} alt="" style={{ height: crop.height, top: crop.top }} className={`absolute left-1/2 w-auto max-w-none min-w-full -translate-x-1/2 object-cover ${blendClass}`} />
          ) : (
            <img src={src} alt="" className={`absolute inset-0 size-full object-cover ${blendClass}`} />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-4 lg:pt-3">
          <div className="flex w-full items-start justify-between">
            <p className="text-[12px] leading-[1.5] font-semibold text-[#6b6b6b]">{product.category}</p>
            <button type="button" aria-label="Close quick view" onClick={onClose} className={`rounded-[4px] ${focusRing}`}>
              <Icon src={closeIcon} />
            </button>
          </div>
          <h2 id={titleId} className="text-[24px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111] lg:text-[28px]">
            {title}
          </h2>
          <Link to={`${to}/reviews`} className={`rounded-[4px] text-[13px] leading-[1.5] font-medium whitespace-pre text-[#6b6b6b] hover:text-[#111] ${focusRing}`}>
            <span className="text-[#e8a317]" aria-hidden>
              ★★★★★
            </span>
            <span className="sr-only">Rated</span>
            {`  ${product.rating} · ${product.reviews.toLocaleString('en-US')} reviews`}
          </Link>
          <p className="flex flex-wrap items-baseline gap-2.5 whitespace-nowrap">
            <span className="text-[28px] leading-[1.1] font-bold tracking-[-0.02em] text-[#111]">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="text-[16px] leading-[1.5] text-[#6b6b6b] line-through">
                  <span className="sr-only">was </span>
                  {formatPrice(product.oldPrice)}
                </span>
                <span className="rounded-[6px] bg-[#fcf0ed] px-2 py-[3px] text-[12px] leading-[1.5] font-semibold text-sale">Save {saving}%</span>
              </>
            )}
          </p>
          <p className="max-w-[420px] text-[15px] leading-[1.5] text-[#4a4a4a]">{product.text ?? fallbackText}</p>

          {options && (
            <fieldset className="flex flex-col gap-4">
              <legend className="float-left text-[13px] leading-[1.5] font-medium text-[#6b6b6b]">{options.label}</legend>
              <div className="flex flex-wrap gap-2">
                {options.values.map((value) => (
                  <label key={value} className="cursor-pointer">
                    <input type="radio" name={`${titleId}-option`} checked={option === value} onChange={() => setOption(value)} className="peer sr-only" />
                    <span className="block rounded-[10px] border border-line bg-white px-4 py-[9px] text-[13px] leading-[1.5] font-medium text-[#111] transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                      {value}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          <div className="flex w-full gap-2.5">
            <div role="group" aria-label="Quantity" className="flex shrink-0 items-center overflow-hidden rounded-[10px] border border-line whitespace-nowrap">
              <button type="button" aria-label="Decrease quantity" disabled={quantity === 1} onClick={() => changeQuantity(quantity - 1)} className={stepButton}>
                −
              </button>
              <output aria-live="polite" className="min-w-[10px] text-center text-[15px] leading-[1.5] font-semibold text-[#111]">
                {quantity}
              </output>
              <button type="button" aria-label="Increase quantity" onClick={() => changeQuantity(quantity + 1)} className={stepButton}>
                +
              </button>
            </div>
            <button
              type="button"
              disabled={!product.inStock}
              onClick={addToBasket}
              className={`flex-1 rounded-[10px] bg-brand px-[22px] py-[13px] text-[14px] leading-[1.5] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] disabled:bg-[#b3b3b3] ${focusRing}`}
            >
              <span aria-live="polite">{!product.inStock ? 'Out of stock' : added ? 'Added to basket ✓' : 'Add to basket'}</span>
            </button>
          </div>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${message}`}
            target="_blank"
            rel="noreferrer"
            className={`flex h-[47px] w-full items-center justify-center gap-2.5 rounded-[10px] bg-[#1daa61] px-5 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#17965a] ${focusRing}`}
          >
            <Icon src={chatIcon} />
            Order on WhatsApp
          </a>
          <p className="w-full rounded-[12px] border border-line bg-white p-[14px] text-[13px] leading-[1.5] font-medium text-[#4a4a4a]">
            <span className="block max-w-[360px]">
              {product.sameDay ? 'Same-day in Accra if you order in the next 2h 14m · Free over GHS 500' : 'Delivered in 1–3 days across Ghana · Free in Accra over GHS 500'}
            </span>
          </p>
          <Link to={to} className={`rounded-[4px] text-[14px] leading-[1.5] font-semibold text-[#111] hover:underline ${focusRing}`}>
            View full details
          </Link>
        </div>
      </div>
    </Dialog>
  )
}

export default QuickView
