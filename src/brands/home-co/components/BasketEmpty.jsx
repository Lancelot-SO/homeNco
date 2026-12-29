import { Link } from 'react-router'
import bagIcon from '../assets/icons/basket-empty-bag-40.svg'
import bagMobileIcon from '../assets/icons/basket-m-empty-bag-36.svg'
import { popularNow, wishlistCount } from '../data/basket'
import Icon from '../../../shared/components/Icon'
import StoreProductCard from './StoreProductCard'

const button =
  'flex w-full items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:w-auto lg:px-6 lg:py-[14px] lg:text-[14px]'

// Shown instead of the basket when it has no lines.
function BasketEmpty() {
  return (
    <div className="px-4 pt-2 pb-10 lg:px-14 lg:pt-10 lg:pb-24">
      <section aria-labelledby="basket-empty-title" className="mx-auto flex max-w-[520px] flex-col items-center gap-[14px] pt-10 pb-6 text-center lg:gap-4 lg:pt-12 lg:pb-8">
        <div className="flex size-24 items-center justify-center rounded-full bg-[#fff9e6] lg:size-28 lg:bg-[#f5f5f5]">
          <Icon src={bagIcon} mobileSrc={bagMobileIcon} />
        </div>
        <h1 id="basket-empty-title" className="text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[36px] lg:leading-[1.1] lg:tracking-[-0.02em]">
          Your basket is empty
        </h1>
        <p className="text-[15px] leading-[1.5] text-[#6b6b6b] lg:text-[16px] lg:leading-[normal]">
          <span className="hidden lg:inline">Looks like you haven’t added anything yet. </span>
          Start with our best sellers or pick up where you left off in your wishlist.
        </p>
        <div className="flex w-full flex-col gap-[14px] lg:w-auto lg:flex-row lg:gap-2.5">
          <Link to="/shop" className={`${button} bg-brand text-white hover:bg-[#5a2410]`}>
            Start shopping
          </Link>
          <Link to="/wishlist" className={`${button} border border-line bg-white text-[#111] hover:border-[#111]`}>
            View wishlist ({wishlistCount})
          </Link>
        </div>
      </section>

      {popularNow.length > 0 && (
        <section aria-labelledby="basket-popular-title" className="flex flex-col gap-4 pt-5 lg:mt-8 lg:gap-6 lg:border-t lg:border-line lg:pt-12">
          <h2 id="basket-popular-title" className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
            Popular right now
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 lg:grid-cols-5 lg:gap-6">
            {popularNow.map((product) => (
              <StoreProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default BasketEmpty
