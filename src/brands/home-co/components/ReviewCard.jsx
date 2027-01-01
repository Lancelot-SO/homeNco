import { formatReviewDate } from '../data/reviews'
import { ReviewStars } from './ReviewStars'

// One review in the list, with the shop's reply under it when there is one.
function ReviewCard({ review }) {
  return (
    <li className="flex flex-col items-start gap-2 border-t border-line py-[14px] lg:py-5">
      <div className="flex w-full items-start justify-between gap-3 leading-[1.5]">
        <p className="min-w-0 text-[14px] font-semibold text-[#111]">{review.city ? `${review.name} · ${review.city}` : review.name}</p>
        <time dateTime={review.date} className="shrink-0 text-[12px] whitespace-nowrap text-[#6b6b6b]">
          {formatReviewDate(review.date)}
        </time>
      </div>
      <div className="flex items-center gap-2 leading-[1.5] whitespace-nowrap">
        <ReviewStars rating={review.rating} className="text-[13px]" />
        {review.pending && <p className="text-[12px] font-medium text-[#6b6b6b]">Your review · being checked</p>}
      </div>
      <p className="w-full text-[14px] leading-[1.5] break-words text-[#4a4a4a]">“{review.body}”</p>
      {review.photos.length > 0 && (
        <ul aria-label="Photos from this review" className="flex flex-wrap gap-2">
          {review.photos.map((src, index) => (
            <li key={index}>
              <img src={src} alt={`Customer photo ${index + 1}`} loading="lazy" className="size-16 rounded-[10px] bg-[#f5f5f5] object-cover" />
            </li>
          ))}
        </ul>
      )}
      {review.reply && (
        <div className="w-full rounded-[10px] bg-[#f5f5f5] px-3 py-2.5">
          <p className="text-[12px] leading-[1.5] font-semibold text-[#111]">HOME & CO. replied</p>
          <p className="text-[13px] leading-[1.5] break-words text-[#4a4a4a]">{review.reply}</p>
        </div>
      )}
    </li>
  )
}

export default ReviewCard
