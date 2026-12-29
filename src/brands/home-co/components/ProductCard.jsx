import { Link } from 'react-router'
import cartWhite from '../assets/icons/cart-white-18.svg'
import heartIcon from '../assets/icons/heart.svg'
import mobileCartWhite from '../assets/icons/m-cart-white-15.svg'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'

function ProductCard({ product }) {
  const { addItem } = useCart()
  const wishlist = useWishlist()
  const wished = wishlist.has(product.slug)
  const to = `/products/${product.slug}`
  const isSale = Boolean(product.oldPrice)

  return (
    <article className={`min-w-0 flex-col gap-2 lg:gap-3 ${product.desktopOnly ? 'hidden md:flex' : 'flex'}`}>
      <div className="relative">
        <Link to={to} aria-label={product.name}>
          <Photo photo={product.photo} className="h-[170px] w-full rounded-xl lg:h-[250px] lg:rounded-[14px]" />
        </Link>
        {product.tag && (
          <span className={`absolute top-2.5 left-2.5 rounded-full px-2 py-[3px] text-[10px] leading-[normal] font-semibold text-white lg:top-3 lg:left-3 lg:py-1 lg:text-[11px] ${isSale ? 'bg-sale lg:px-[9px]' : 'bg-brand lg:px-2.5'}`}>
            {product.tag}
          </span>
        )}
        <button
          type="button"
          aria-label={`Save ${product.name} to wishlist`}
          aria-pressed={wished}
          onClick={() => wishlist.toggle(product)}
          className={`absolute top-3 right-3 hidden rounded-full p-2 transition-colors lg:block ${wished ? 'bg-[#f4d9d4]' : 'bg-white hover:bg-[#f6f5f2]'}`}
        >
          <Icon src={heartIcon} />
        </button>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2 leading-[normal] lg:gap-y-1">
        <p className="col-start-1 text-[11px] text-muted lg:text-[12px]">{product.category}</p>
        <Link to={to} className="col-start-1 text-[13px] font-medium text-ink hover:text-brand lg:truncate lg:text-[15px]">
          <span className="lg:hidden">{product.shortName ?? product.name}</span>
          <span className="hidden lg:inline">{product.name}</span>
        </Link>
        <p className="col-start-1 flex items-center gap-[5px] text-[11px] whitespace-nowrap lg:gap-1.5 lg:text-[12px]">
          <span className="text-star" aria-hidden>★★★★★</span>
          <span className="text-muted">
            <span className="sr-only">Rated </span>
            {product.rating} ({product.reviews.toLocaleString('en-US')})
          </span>
        </p>
        <p className="col-start-1 flex items-center justify-between gap-2 whitespace-nowrap lg:justify-start">
          <span className="text-[15px] font-bold text-ink lg:text-[16px]">{formatPrice(product.price)}</span>
          {isSale && <s className="text-[11px] text-muted lg:text-[13px]">{formatPrice(product.oldPrice)}</s>}
        </p>
        <button
          type="button"
          aria-label={`Add ${product.name} to basket`}
          onClick={() => addItem(product)}
          className="col-start-2 row-start-4 rounded-[10px] bg-brand p-2 transition-colors hover:bg-[#5a2410] lg:row-span-4 lg:row-start-1 lg:p-2.5"
        >
          <Icon src={cartWhite} mobileSrc={mobileCartWhite} />
        </button>
      </div>
    </article>
  )
}

export default ProductCard
