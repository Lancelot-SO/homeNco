import { Link } from 'react-router'
import Photo from '../../../shared/components/Photo'
import { formatPrice } from '../data/home'

// One product column at the top of the compare table.
function CompareProduct({ product, added, onAddToBasket, onRemove }) {
  const to = `/products/${product.slug}`
  return (
    <div role="columnheader" className="flex min-w-0 flex-col items-start gap-2 lg:gap-[10px] lg:border-l lg:border-line lg:p-6">
      <Link to={to} tabIndex={-1} aria-hidden="true" className="block w-full">
        <Photo photo={product.photo} background="bg-[#f5f5f5]" className="h-[167px] w-full rounded-[10px] lg:h-[240px] lg:rounded-[14px]" />
      </Link>
      <Link
        to={to}
        className="grow text-[14px] leading-[normal] font-medium text-[#111] hover:underline lg:text-[16px] lg:leading-[1.5] lg:font-semibold"
      >
        {product.name}
      </Link>
      <p className="text-[15px] leading-[normal] font-bold text-[#111] lg:text-[18px] lg:leading-[1.5]">{formatPrice(product.price)}</p>
      <button
        type="button"
        disabled={!product.inStock}
        onClick={onAddToBasket}
        aria-label={`Add ${product.name} to basket`}
        className="w-full rounded-[10px] bg-brand px-5 py-[10px] text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:bg-[#bdbdbd] lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]"
      >
        {!product.inStock ? (
          'Out of stock'
        ) : added ? (
          'Added'
        ) : (
          <>
            Add<span className="hidden lg:inline"> to basket</span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${product.name} from comparison`}
        className="rounded-[4px] text-[13px] leading-[1.5] font-semibold text-[#6b6b6b] hover:text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Remove
      </button>
    </div>
  )
}

export default CompareProduct
