import { Link } from 'react-router'
import heartIcon from '../assets/icons/wishlist-empty-heart-28.svg'
import heartMobileIcon from '../assets/icons/wishlist-m-empty-heart-32.svg'
import { emptyWishlist, wishlistPopular } from '../data/wishlist'
import Icon from '../../../shared/components/Icon'
import { widePrimaryButton } from './orderHistoryStyles'
import StoreProductCard from './StoreProductCard'

// Shown inside the account frame when nothing is saved.
function WishlistEmpty() {
  return (
    <div className="flex flex-col gap-7">
      <section aria-labelledby="wishlist-empty-title" className="flex flex-col items-center gap-2.5 rounded-[12px] border border-line bg-white p-7 text-center lg:gap-3 lg:p-14">
        <div className="flex items-center justify-center lg:size-[72px] lg:rounded-full lg:border lg:border-line">
          <Icon src={heartIcon} mobileSrc={heartMobileIcon} />
        </div>
        <h2 id="wishlist-empty-title" className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
          {emptyWishlist.title}
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#6b6b6b] lg:hidden">{emptyWishlist.mobileText}</p>
        <p className="hidden max-w-[460px] text-[15px] leading-[1.5] text-[#6b6b6b] lg:block">{emptyWishlist.text}</p>
        <Link to={emptyWishlist.action.to} className={widePrimaryButton}>
          {emptyWishlist.action.label}
        </Link>
      </section>

      {wishlistPopular.length > 0 && (
        <section aria-labelledby="wishlist-popular-title" className="hidden flex-col gap-5 lg:flex">
          <h2 id="wishlist-popular-title" className="text-[24px] leading-[1.5] font-semibold text-[#111]">
            Popular right now
          </h2>
          <div className="grid max-w-[1328px] grid-cols-4 gap-6">
            {wishlistPopular.map((product) => (
              <StoreProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default WishlistEmpty
