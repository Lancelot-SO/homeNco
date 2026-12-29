import { useState } from 'react'
import { ratingLabels } from '../data/reviews'

const levels = [1, 2, 3, 4, 5]

// Read-only star row; the text size and line height come from `className`.
export function ReviewStars({ rating, className = '' }) {
  const filled = Math.round(rating)
  return (
    <p role="img" aria-label={`${rating} out of 5 stars`} className={className}>
      <span aria-hidden="true" className="text-[#e3a400]">
        {'★'.repeat(filled)}
      </span>
      <span aria-hidden="true" className="text-line">
        {'★'.repeat(5 - filled)}
      </span>
    </p>
  )
}

// Star rating input: a radio group, so arrow keys move between the stars.
export function ReviewStarInput({ value, onChange, invalid, describedBy, firstRef }) {
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <div className="flex items-center gap-1.5" onMouseLeave={() => setHover(0)}>
      {levels.map((level) => (
        <label key={level} onMouseEnter={() => setHover(level)} className="cursor-pointer">
          <input
            ref={level === 1 ? firstRef : undefined}
            type="radio"
            name="rating"
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`block rounded-[4px] text-[32px] leading-[1.15] tracking-[-0.015em] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand lg:text-[34px] lg:leading-[1.1] lg:tracking-[-0.02em] ${
              level <= shown ? 'text-[#e3a400]' : 'text-line'
            }`}
          >
            ★
          </span>
          <span className="sr-only">
            {level} {level === 1 ? 'star' : 'stars'}: {ratingLabels[level]}
          </span>
        </label>
      ))}
      {shown > 0 && (
        <span aria-hidden="true" className="pl-1.5 text-[13px] leading-[1.5] font-medium text-[#4a4a4a] lg:text-[14px]">
          {ratingLabels[shown]}
        </span>
      )}
    </div>
  )
}
