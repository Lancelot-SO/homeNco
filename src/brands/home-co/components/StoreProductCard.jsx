import { Link } from 'react-router'
import cartIcon from '../assets/icons/cart-white-16.svg'
import heartIcon from '../assets/icons/heart-14.svg'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'

const pill = 'rounded-full px-2 py-[5px] text-[11px] leading-none font-semibold text-white'

// Product card with tag + discount pills, a quick-view button on hover and the price stacked over
// the old price. `product.image` either has the grey tile background already or, with `product.blend`,
// is a white-background photo multiplied into the tile.
function StoreProductCard({ product, className = '' }) {
  const { addItem } = useCart()
  const wishlist = useWishlist()
  const wished = wishlist.has(product.slug)
  const to = `/products/${product.slug}`

  return (
    <article className={`group relative flex min-w-0 flex-col gap-[14px] ${className}`}>
      <div className="relative aspect-[248/220] w-full overflow-hidden rounded-[14px] bg-[#f5f5f5]">
        <Link to={to} aria-label={product.name}>
          <img src={product.image} alt="" loading="lazy" className={`absolute inset-0 size-full object-cover ${product.blend ? 'mix-blend-multiply' : ''}`} />
        </Link>
        <div className="pointer-events-none absolute top-2.5 left-2.5 flex gap-1.5">
          {product.tag && <span className={`${pill} bg-[#1f1d1a]`}>{product.tag}</span>}
          {product.discount && <span className={`${pill} bg-[#a80000] tracking-[0.06em] uppercase`}>{product.discount}</span>}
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
        <Link
          to={to}
          className="absolute inset-x-3 bottom-3 hidden translate-y-[55px] rounded-[10px] border border-line bg-white py-2.5 text-center text-[13px] leading-[normal] font-semibold text-[#111] opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 lg:block"
        >
          Quick view
        </Link>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-1 pb-1 lg:min-h-[135px]">
        <p className="text-[11px] leading-none font-semibold text-[#7a7772]">{product.category}</p>
        <Link to={to} className="text-[15px] leading-[1.35] font-semibold text-[#1f1d1a] hover:text-brand">
          {product.name}
        </Link>
        <p className="flex items-center gap-1 text-[12px] leading-[1.4] whitespace-nowrap">
          <span className="text-star" aria-hidden>★★★★★</span>
          <span className="text-[#7a7772]">
            <span className="sr-only">Rated </span>
            {product.rating} ({product.reviews.toLocaleString('en-US')})
          </span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <p className="flex min-w-0 flex-col leading-[1.2] whitespace-nowrap">
            <span className="text-[18px] font-bold tracking-[-0.005em] text-[#1f1d1a]">{formatPrice(product.price)}</span>
            {product.oldPrice && <s className="text-[13px] text-[#7a7772] no-underline">{formatPrice(product.oldPrice)}</s>}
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
    </article>
  )
}

export default StoreProductCard
