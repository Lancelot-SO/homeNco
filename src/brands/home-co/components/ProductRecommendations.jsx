import { Link } from 'react-router'
import arrowRight from '../assets/icons/product-arrow-right-12.svg'
import Icon from '../../../shared/components/Icon'
import StoreProductCard from './StoreProductCard'

// "You might also like" row under the product detail (the mobile design leaves it out).
function ProductRecommendations({ products }) {
  if (products.length === 0) return null
  return (
    <section aria-labelledby="product-recommendations-title" className="hidden flex-col gap-6 pt-14 md:flex lg:pt-[88px]">
      <div className="flex items-center justify-between gap-4">
        <h2 id="product-recommendations-title" className="text-[28px] leading-none font-medium tracking-[-0.03em] text-[#1f1d1a] lg:text-[36px]">
          You might also like
        </h2>
        <Link to="/shop" className="flex items-center gap-1.5 text-[14px] leading-[1.4] font-medium whitespace-nowrap text-[#1f1d1a] hover:text-brand">
          Shop all
          <Icon src={arrowRight} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <StoreProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  )
}

export default ProductRecommendations
