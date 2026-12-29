import { formatCount } from '../data/reviews'
import { ReviewStars } from './ReviewStars'

// Average score with the share of reviews at each star level.
function ReviewSummary({ summary }) {
  const largest = Math.max(...Object.values(summary.counts), 1)

  return (
    <section aria-label="Rating summary" className="flex items-center gap-5 rounded-[12px] border border-line bg-white p-5">
      <div className="flex shrink-0 flex-col items-center gap-0.5 whitespace-nowrap">
        <p className="text-[44px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111]">{summary.rating.toFixed(1)}</p>
        <ReviewStars rating={summary.rating} className="text-[14px] leading-[1.5]" />
        <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">
          {formatCount(summary.total)} {summary.total === 1 ? 'review' : 'reviews'}
        </p>
      </div>
      <dl className="flex min-w-0 flex-1 flex-col gap-1.5">
        {[5, 4, 3, 2, 1].map((stars) => {
          const count = summary.counts[stars]
          return (
            <div key={stars} className="flex items-center gap-2">
              <dt className="text-[12px] leading-[1.5] font-medium text-[#6b6b6b]">
                {stars}
                <span className="sr-only"> stars</span>
              </dt>
              <dd className="h-1.5 w-[100px] overflow-hidden rounded-[4px] bg-line">
                <span className="sr-only">{formatCount(count)} {count === 1 ? 'review' : 'reviews'}</span>
                {count > 0 && <span aria-hidden="true" className="block h-full min-w-0.5 rounded-[4px] bg-[#111]" style={{ width: `${(count / largest) * 100}%` }} />}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

export default ReviewSummary
