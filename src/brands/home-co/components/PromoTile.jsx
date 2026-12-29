import { Link } from 'react-router'
import arrowIcon from '../assets/icons/arrow-up-right-white-12.svg'
import { formatPrice } from '../data/home'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'

// Lifestyle photo with a bundle offer card, placed among the product cards of a listing.
function PromoTile({ promo, className = '' }) {
  const { addItem } = useCart()
  const { bundle, image } = promo
  const to = `/bundles/${bundle.slug}`

  return (
    <article className={`relative overflow-hidden rounded-[14px] bg-[#f5f5f5] ${className}`}>
      <img src={image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
      <div className="absolute bottom-[18px] left-3 flex flex-col items-start gap-1 rounded-[14px] border border-[#e7e5e1] bg-white px-[14px] py-3 whitespace-nowrap lg:top-5 lg:right-[5px] lg:bottom-auto lg:left-auto lg:gap-2 lg:px-[18px] lg:py-4">
        <div className="flex w-full items-start justify-between gap-[30px]">
          <p className="text-[12px] leading-[1.4] text-[#5b5853]">Bundle · save {bundle.saving}</p>
          <Link
            to={to}
            aria-label={`View the ${bundle.name} bundle`}
            className="hidden size-[26px] items-center justify-center rounded-full bg-brand transition-colors hover:bg-[#5a2410] lg:flex"
          >
            <Icon src={arrowIcon} />
          </Link>
        </div>
        <h3 className="text-[17px] leading-none font-bold tracking-[-0.01em] text-ink lg:text-[26px] lg:tracking-[-0.02em]">
          {/* The whole tile is the link on mobile, where the card has no buttons. */}
          <Link to={to} className="after:absolute after:inset-0 lg:after:hidden">
            {bundle.name}
          </Link>
        </h3>
        <div className="flex items-center gap-3">
          <p className="text-[16px] leading-none font-bold tracking-[-0.01em] text-ink lg:text-[22px]">{formatPrice(bundle.price)}</p>
          <button
            type="button"
            onClick={() => addItem({ slug: `bundle-${bundle.slug}`, name: bundle.name, price: bundle.price, oldPrice: bundle.oldPrice, image, to })}
            aria-label={`Add ${bundle.name} bundle to basket`}
            className="hidden rounded-[10px] bg-brand px-4 py-2 text-[14px] leading-[1.4] font-medium text-white transition-colors hover:bg-[#5a2410] lg:block"
          >
            Add bundle
          </button>
        </div>
      </div>
    </article>
  )
}

export default PromoTile
