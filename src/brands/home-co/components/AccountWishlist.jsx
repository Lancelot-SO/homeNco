import { Link } from 'react-router'
import arrowIcon from '../assets/icons/account-arrow-right-ink-12.svg'
import { getProduct, savingPercent } from '../data/products'
import { useCart } from '../../../shared/context/cart'
import { useWishlist } from '../../../shared/context/wishlist'
import Icon from '../../../shared/components/Icon'
import StoreProductCard from './StoreProductCard'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const link = `flex items-center gap-1.5 rounded-[4px] text-[14px] leading-[1.4] font-medium whitespace-nowrap text-[#1f1d1a] hover:underline ${focus}`

// A saved item in the shape StoreProductCard expects; reduced items carry the "Price drop" pills.
const toCard = (item) => {
  const product = getProduct(item.slug)
  const saving = savingPercent(item)
  return {
    ...item,
    category: product?.category,
    rating: product?.rating ?? 0,
    reviews: product?.reviews ?? 0,
    blend: product?.photo?.blend,
    tag: saving ? 'Price drop' : undefined,
    discount: saving ? `-${saving}%` : undefined,
  }
}

// The first four saved items on the desktop account overview (the mobile design leaves the wishlist to its own tab).
function AccountWishlist() {
  const { items } = useWishlist()
  const { addItem } = useCart()
  const priceDrops = items.filter((item) => item.oldPrice > item.price).length

  return (
    <section aria-labelledby="account-wishlist" className="hidden flex-col gap-5 lg:flex">
      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 id="account-wishlist" className="text-[40px] leading-none font-semibold tracking-[-0.03em] text-[#1f1d1a]">
            Your wishlist
          </h2>
          {priceDrops > 0 && (
            <p className="rounded-[10px] bg-[#fff1f1] px-2.5 py-[5px] text-[12px] leading-[1.4] whitespace-nowrap text-[#a80000]">
              {priceDrops} price {priceDrops === 1 ? 'drop' : 'drops'}
            </p>
          )}
        </div>
        {items.length > 0 ? (
          <button type="button" onClick={() => items.forEach((item) => addItem(item))} className={link}>
            Add all to basket
            <Icon src={arrowIcon} />
          </button>
        ) : (
          <Link to="/shop" className={link}>
            Find something to save
            <Icon src={arrowIcon} />
          </Link>
        )}
      </div>
      {items.length === 0 ? (
        <p className="rounded-[12px] border border-line px-[22px] py-5 text-[14px] leading-[1.5] text-[#5b5853]">Tap the heart on any product to save it here.</p>
      ) : (
        <div className="grid grid-cols-4 gap-4">
          {items.slice(0, 4).map((item) => (
            <StoreProductCard key={item.slug} product={toCard(item)} />
          ))}
        </div>
      )}
    </section>
  )
}

export default AccountWishlist
