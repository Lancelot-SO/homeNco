import { useState } from 'react'
import { Link } from 'react-router'
import cartIcon from '../assets/icons/cart-white-16.svg'
import heartIcon from '../assets/icons/heart-14.svg'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'
import QuickView from './QuickView'

const pill = 'rounded-full px-2 py-[5px] text-[11px] leading-none font-semibold whitespace-nowrap text-white'

// Product card for the Deals and product listing grids: tag + discount pills, quick view on
// hover and the price stacked over the old price. `product.photo` is { src, crop?, blend? } (see data/listings.js).
function ListingCard({ product }) {
  const { addItem } = useCart()
  const wishlist = useWishlist()
  const wished = wishlist.has(product.slug)
  const [quickView, setQuickView] = useState(false)
  const to = `/products/${product.slug}`
  const { src, crop, blend } = product.photo
  const blendClass = blend ? 'mix-blend-multiply' : ''

  return (
    <article className="group flex min-w-0 flex-col gap-[14px]">
      <div className="relative aspect-[248/220] w-full overflow-hidden rounded-[14px] bg-[#f5f5f5]">
        <Link to={to} aria-label={product.name} className="absolute inset-0">
          {crop ? (
            // Zoomed crop, sized from the tile's height so the photo keeps its proportions.
            <img
              src={src}
              alt=""
              loading="lazy"
              style={{ height: crop.height, top: crop.top }}
              className={`absolute left-0 w-auto max-w-none min-w-full object-cover ${blendClass}`}
            />
          ) : (
            <img src={src} alt="" loading="lazy" className={`absolute inset-0 size-full object-cover ${blendClass}`} />
          )}
        </Link>
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex gap-1.5">
          {product.tag && <span className={`${pill} bg-[#1f1d1a]`}>{product.tag}</span>}
          {product.discount && <span className={`${pill} bg-[#a80000] tracking-[0.06em]`}>{product.discount}</span>}
        </div>
        <button
          type="button"
          aria-label={`Save ${product.name} to wishlist`}
          aria-pressed={wished}
          onClick={() => wishlist.toggle(product)}
          className={`absolute top-2.5 right-2 rounded-[10px] p-[7px] transition-colors ${wished ? 'bg-[#f4d9d4]' : 'bg-white/90 hover:bg-white'}`}
        >
          <Icon src={heartIcon} />
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Quick view: ${product.name}`}
          onClick={() => setQuickView(true)}
          className="absolute inset-x-3 bottom-3 hidden translate-y-[55px] rounded-[10px] border border-line bg-white py-2.5 text-center text-[13px] leading-[normal] font-semibold text-[#111] opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 lg:block"
        >
          Quick view
        </button>
      </div>

      <div className="flex min-h-[135px] flex-1 flex-col gap-1 px-1 pb-1">
        <p className="text-[11px] leading-none font-semibold whitespace-nowrap text-muted">{product.category}</p>
        <Link to={to} className="text-[15px] leading-[1.35] font-semibold text-ink hover:text-brand">
          {product.name}
        </Link>
        <p className="flex items-center gap-1 text-[12px] leading-[1.4] whitespace-nowrap">
          <span className="text-star" aria-hidden>★★★★★</span>
          <span className="text-muted">
            <span className="sr-only">Rated </span>
            {product.rating} ({product.reviews.toLocaleString('en-US')})
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <p className="flex min-w-0 flex-col leading-[1.2] whitespace-nowrap">
            <span className="text-[18px] font-bold tracking-[-0.005em] text-ink">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <span className="text-[13px] text-muted">
                <span className="sr-only">was </span>
                {formatPrice(product.oldPrice)}
              </span>
            )}
          </p>
          <button
            type="button"
            aria-label={`Add ${product.name} to basket`}
            onClick={() => addItem(product)}
            className="shrink-0 rounded-[10px] bg-brand p-[11px] transition-colors hover:bg-[#5a2410]"
          >
            <Icon src={cartIcon} />
          </button>
        </div>
      </div>

      {quickView && <QuickView product={product} onClose={() => setQuickView(false)} />}
    </article>
  )
}

export default ListingCard
