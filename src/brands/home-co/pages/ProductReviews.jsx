import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import chevronDown from '../assets/icons/search-chevron-down-14.svg'
import { categories } from '../data/home'
import { getProduct } from '../data/products'
import { formatCount, getReviews, reviewFilters, reviewSortOptions, useSubmittedReviews } from '../data/reviews'
import Icon from '../../../shared/components/Icon'
import MobilePageBar from '../components/MobilePageBar'
import ReviewCard from '../components/ReviewCard'
import ReviewSummary from '../components/ReviewSummary'
import WriteReviewDialog from '../components/WriteReviewDialog'

const pageSize = 5
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const writeButton = `items-center justify-center rounded-[10px] bg-brand text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] ${focusRing}`

function Breadcrumb({ product, crumb }) {
  const category = categories.find((item) => item.name === product.category || item.shortName === product.category)
  const links = [
    { label: 'Home', to: '/' },
    { label: product.category, to: category ? `/categories/${category.slug}` : '/categories' },
    { label: crumb, to: `/products/${product.slug}` },
  ]
  return (
    <nav aria-label="Breadcrumb" className="hidden lg:block">
      <ol className="flex flex-wrap text-[13px] leading-[normal] text-[#6b6b6b]">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="hover:text-[#111] hover:underline">
              {link.label}
            </Link>
            <span aria-hidden="true" className="px-[7px]">
              /
            </span>
          </li>
        ))}
        <li aria-current="page">Reviews</li>
      </ol>
    </nav>
  )
}

function Reviews({ product }) {
  const details = getReviews(product)
  const submitted = useSubmittedReviews(product.slug)
  const [searchParams, setSearchParams] = useSearchParams()
  const [writing, setWriting] = useState(() => searchParams.get('write') === '1')
  const [filterId, setFilterId] = useState('all')
  const [sortId, setSortId] = useState(reviewSortOptions[0].id)
  const [visible, setVisible] = useState(pageSize)
  const [voted, setVoted] = useState(() => new Set())

  // Reviews written this session count towards the totals.
  const counts = { ...details.summary.counts }
  for (const review of submitted) counts[review.rating] += 1
  const summary = {
    ...details.summary,
    counts,
    total: details.summary.total + submitted.length,
    photos: details.summary.photos + submitted.filter((review) => review.photos.length > 0).length,
  }

  const filter = reviewFilters.find((option) => option.id === filterId)
  const sort = reviewSortOptions.find((option) => option.id === sortId)
  // This session's reviews stay on top, whatever the sort.
  const results = [...submitted.filter(filter.match), ...details.reviews.filter(filter.match).sort(sort.compare)]
  const shown = results.slice(0, visible)
  // The mock list holds only the first few of the reviews the summary counts.
  const total = Math.max(filter.total(summary), results.length)

  const closeDialog = () => {
    setWriting(false)
    if (searchParams.has('write')) {
      const next = new URLSearchParams(searchParams)
      next.delete('write')
      setSearchParams(next, { replace: true })
    }
  }

  const toggleVote = (id) =>
    setVoted((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <>
      <MobilePageBar title={`Reviews (${formatCount(summary.total)})`} />
      <div className="mx-auto max-w-[1728px] px-4 pt-2 pb-10 lg:px-10 lg:pt-10 lg:pb-24 2xl:px-14">
        <div className="lg:mb-7 lg:flex lg:items-end lg:justify-between lg:gap-6">
          <div className="flex min-w-0 flex-col gap-1.5">
            <Breadcrumb product={product} crumb={details.crumb} />
            <h1 className="sr-only lg:not-sr-only lg:text-[32px] lg:leading-[normal] lg:font-semibold lg:text-[#111]">Reviews for {details.title}</h1>
          </div>
          <button type="button" onClick={() => setWriting(true)} className={`hidden shrink-0 px-5 py-[14px] lg:inline-flex ${writeButton}`}>
            Write a review
          </button>
        </div>

        <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start lg:gap-12">
          <div className="flex flex-col gap-[18px] lg:w-[360px] lg:shrink-0 lg:gap-6">
            <ReviewSummary summary={summary} />

            <div role="group" aria-label="Filter reviews" className="flex flex-wrap gap-2">
              {reviewFilters.map((option) => {
                const selected = option.id === filterId
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setFilterId(option.id)
                      setVisible(pageSize)
                    }}
                    className={`rounded-[10px] px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors ${focusRing} ${
                      selected ? 'bg-brand text-white' : 'border border-line bg-white text-[#111] hover:border-[#111]'
                    }`}
                  >
                    {option.label(summary)}
                  </button>
                )
              })}
            </div>

            {details.customerPhotos.length > 0 && (
              <section aria-labelledby="customer-photos-title" className="hidden flex-col gap-2.5 lg:flex">
                <h2 id="customer-photos-title" className="text-[15px] leading-[normal] font-semibold text-[#111]">
                  Customer photos ({formatCount(summary.photos)})
                </h2>
                <ul className="flex flex-wrap gap-x-2">
                  {details.customerPhotos.map((src, index) => (
                    <li key={index}>
                      <img src={src} alt={`Customer photo ${index + 1}`} loading="lazy" className="block size-28 rounded-[8px] bg-tile object-cover" />
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <section aria-label="Reviews" className="flex min-w-0 flex-col lg:flex-1">
            <div className="hidden items-start justify-between gap-4 pb-4 lg:flex">
              <p aria-live="polite" className="text-[14px] leading-[normal] text-[#6b6b6b]">
                {shown.length > 0 ? `Showing 1–${shown.length} of ${formatCount(total)}` : 'No reviews to show'}
              </p>
              <label
                className="relative flex shrink-0 items-center rounded-[10px] border border-line px-3 py-2 text-[13px] leading-[normal] font-medium whitespace-nowrap text-[#111] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand"
              >
                <span>Sort: {sort.label}</span>
                <Icon src={chevronDown} />
                <select
                  aria-label="Sort reviews"
                  value={sortId}
                  onChange={(event) => {
                    setSortId(event.target.value)
                    setVisible(pageSize)
                  }}
                  className="absolute inset-0 size-full cursor-pointer opacity-0"
                >
                  {reviewSortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {shown.length > 0 ? (
              <ul className="flex flex-col gap-[18px] lg:gap-0">
                {shown.map((review) => (
                  <ReviewCard key={review.id} review={review} voted={voted.has(review.id)} onVote={() => toggleVote(review.id)} />
                ))}
              </ul>
            ) : (
              <p className="border-t border-line py-[14px] text-[14px] leading-[1.5] text-[#4a4a4a] lg:py-5">No reviews match this filter yet.</p>
            )}

            {results.length > shown.length && (
              <button
                type="button"
                onClick={() => setVisible((count) => count + pageSize)}
                className={`mt-[18px] w-full rounded-[10px] border border-[#111] px-5 py-[14px] text-[14px] leading-[normal] font-semibold text-[#111] transition-colors hover:bg-[#f5f5f5] lg:mt-0 ${focusRing}`}
              >
                Show more reviews
              </button>
            )}

            <button type="button" onClick={() => setWriting(true)} className={`mt-[18px] flex w-full px-5 py-4 lg:hidden ${writeButton}`}>
              Write a review
            </button>
          </section>
        </div>
      </div>

      <WriteReviewDialog open={writing} onClose={closeDialog} product={product} />
    </>
  )
}

// "2.7 Reviews": every review for one product, with the rating summary and filters.
function ProductReviews() {
  const { slug } = useParams()
  const product = getProduct(slug)

  if (!product) {
    return (
      <section className="mx-auto flex max-w-[1728px] flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-[28px] font-bold text-ink">We can’t find that product</h1>
        <p className="text-[15px] text-body">It may have been moved or is no longer sold.</p>
        <Link to="/shop" className="rounded-[10px] bg-brand px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#5a2410]">
          Browse the shop
        </Link>
      </section>
    )
  }

  return <Reviews key={product.slug} product={product} />
}

export default ProductReviews
