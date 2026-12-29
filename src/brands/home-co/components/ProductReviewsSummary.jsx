import { Link } from 'react-router'

const photoTile = 'relative size-[58px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] lg:size-16'

function ReviewPhoto({ photo }) {
  const image = `absolute inset-0 size-full object-cover ${photo.blend ? 'mix-blend-multiply' : ''}`
  return (
    <li className={photoTile}>
      {photo.mobileSrc ? (
        <>
          <img src={photo.mobileSrc} alt="" loading="lazy" className={`${image} lg:hidden`} />
          <img src={photo.src} alt="" loading="lazy" className={`${image} hidden lg:block`} />
        </>
      ) : (
        <img src={photo.src} alt="" loading="lazy" className={image} />
      )}
    </li>
  )
}

// Reviews card of the product detail page: the latest reviews (one on mobile) with links to the rest.
function ProductReviewsSummary({ product, reviews, onWriteReview }) {
  return (
    <section aria-labelledby="product-reviews-title" className="flex flex-col gap-3 rounded-xl border border-line bg-white p-[18px] lg:gap-4 lg:px-[22px] lg:pt-5 lg:pb-[22px]">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 whitespace-nowrap text-[#1f1d1a]">
        <h2 id="product-reviews-title" className="text-[15px] leading-[1.35] font-semibold">
          Reviews ({product.reviews.toLocaleString('en-US')})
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

      <ul className="flex flex-col gap-3 lg:gap-4">
        {reviews.map((review, index) => (
          <li key={review.name} className={`flex-col gap-3 lg:gap-2 ${index === 0 ? 'flex' : 'hidden lg:flex'}`}>
            <div className="flex items-center gap-2.5 lg:gap-3">
              <img src={review.avatar} alt="" className="size-[34px] shrink-0 rounded-full object-cover lg:size-[38px]" />
              <div className="flex min-w-0 flex-col gap-px whitespace-nowrap lg:gap-0.5">
                <p className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">{review.name}</p>
                <p className="flex items-center gap-2 text-[12px] leading-[1.4] lg:flex-row-reverse lg:items-start lg:justify-end lg:gap-2.5">
                  <span className="text-star lg:text-[13px] lg:leading-none lg:font-bold" aria-hidden>
                    <span className="lg:hidden">{'★'.repeat(review.rating)}</span>
                    <span className="hidden lg:inline">{Array(review.rating).fill('★').join(' ')}</span>
                  </span>
                  <span className="sr-only">Rated {review.rating} out of 5 on </span>
                  <span className="text-star lg:text-[#7a7772]">{review.date}</span>
                </p>
              </div>
            </div>
            <p className="text-[13px] leading-[1.45] text-[#5b5853]">
              <span className="lg:hidden">{review.shortQuote ?? review.quote}</span>
              <span className="hidden lg:inline">{review.quote}</span>
            </p>
            {review.photos?.length > 0 && (
              <ul className="flex gap-1.5 lg:gap-2">
                {review.photos.map((photo, photoIndex) => (
                  <ReviewPhoto key={photoIndex} photo={photo} />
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
