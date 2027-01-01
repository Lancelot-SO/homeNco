import { Link } from 'react-router'
import { formatReviewDate } from '../data/reviews'

const photoTile = 'relative size-[58px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] lg:size-16'

function ReviewPhoto({ src }) {
  return (
    <li className={photoTile}>
      <img src={src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
    </li>
  )
}

const initials = (name) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('')

// Reviews card of the product detail page: the latest reviews (one on mobile) with links to the rest.
function ProductReviewsSummary({ product, reviews, total, loading, onWriteReview }) {
  return (
    <section aria-labelledby="product-reviews-title" className="flex flex-col gap-3 rounded-xl border border-line bg-white p-[18px] lg:gap-4 lg:px-[22px] lg:pt-5 lg:pb-[22px]">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 whitespace-nowrap text-[#1f1d1a]">
        <h2 id="product-reviews-title" className="text-[15px] leading-[1.35] font-semibold">
          Reviews ({total.toLocaleString('en-US')})
        </h2>
        <div className="flex items-center gap-4 text-[14px] leading-[1.4] font-medium">
          <button type="button" onClick={onWriteReview} className="underline underline-offset-2 hover:text-brand">
            Write a review
          </button>
          <Link to={`/products/${product.slug}/reviews`} className="hover:text-brand">
            See more
          </Link>
        </div>
      </div>

      {reviews.length === 0 && <p className="text-[13px] leading-[1.45] text-[#5b5853]">{loading ? 'Loading reviews…' : 'No reviews yet. Bought this? Be the first to tell others what you think.'}</p>}
      <ul className="flex flex-col gap-3 lg:gap-4">
        {reviews.map((review, index) => (
          <li key={review.id} className={`flex-col gap-3 lg:gap-2 ${index === 0 ? 'flex' : 'hidden lg:flex'}`}>
            <div className="flex items-center gap-2.5 lg:gap-3">
              <span aria-hidden className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[12px] font-semibold text-[#1f1d1a] lg:size-[38px]">
                {initials(review.name)}
              </span>
              <div className="flex min-w-0 flex-col gap-px whitespace-nowrap lg:gap-0.5">
                <p className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">
                  {review.name}
                  {review.pending && <span className="font-normal text-[#7a7772]"> · being checked</span>}
                </p>
                <p className="flex items-center gap-2 text-[12px] leading-[1.4] lg:flex-row-reverse lg:items-start lg:justify-end lg:gap-2.5">
                  <span className="text-star lg:text-[13px] lg:leading-none lg:font-bold" aria-hidden>
                    <span className="lg:hidden">{'★'.repeat(review.rating)}</span>
                    <span className="hidden lg:inline">{Array(review.rating).fill('★').join(' ')}</span>
                  </span>
                  <span className="sr-only">Rated {review.rating} out of 5 on </span>
                  <span className="text-star lg:text-[#7a7772]">{formatReviewDate(review.date)}</span>
                </p>
              </div>
            </div>
            <p className="line-clamp-4 text-[13px] leading-[1.45] break-words text-[#5b5853]">
              “{review.body}”
            </p>
            {review.photos.length > 0 && (
              <ul className="flex gap-1.5 lg:gap-2">
                {review.photos.slice(0, 4).map((src) => (
                  <ReviewPhoto key={src} src={src} />
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ProductReviewsSummary
