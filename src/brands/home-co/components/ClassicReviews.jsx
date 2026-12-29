import { useState } from 'react'
import arrowLeft from '../assets/icons/classic-arrow-left-14.svg'
import arrowRightWhite from '../assets/icons/m-arrow-right-white-14.svg'
import Icon from '../../../shared/components/Icon'
import { classicReviews } from '../data/homeClassic'

function Avatar({ review }) {
  if (!review.avatar) {
    return (
      <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tile text-[13px] font-semibold text-[#1f1d1a] lg:size-11 lg:text-[15px]">
        {review.name[0]}
      </span>
    )
  }
  return (
    <>
      <img src={review.mobileAvatar} alt="" width="36" height="36" className="size-9 shrink-0 rounded-full lg:hidden" />
      <img src={review.avatar} alt="" width="44" height="44" className="hidden size-11 shrink-0 rounded-full lg:block" />
    </>
  )
}

// One review at a time; the arrows (desktop only, as in the design) step through them.
function ClassicReviews() {
  const [index, setIndex] = useState(0)
  const review = classicReviews[index]
  const step = (direction) => setIndex((index + direction + classicReviews.length) % classicReviews.length)

  return (
    <section className="mx-auto flex max-w-[1728px] gap-10 px-4 pt-11 lg:px-10 lg:py-20 xl:gap-20 2xl:px-14">
      <div className="hidden w-[30%] max-w-[460px] shrink-0 flex-col gap-3 lg:flex">
        <h2 className="text-[32px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#1f1d1a]">Reviews</h2>
        <p className="max-w-[380px] text-[14px] leading-[1.5] text-[#5b5853]">Real reviews from real homes across Accra, Kumasi, Tema and beyond.</p>
      </div>
      <figure aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-3 lg:gap-4">
        <blockquote className="flex flex-col gap-4">
          <p className="text-[22px] leading-[1.25] font-medium tracking-[-0.015em] text-[#1f1d1a] lg:max-w-[700px] lg:text-[26px]">“{review.quote}”</p>
          <p className="hidden max-w-[640px] text-[14px] leading-[1.5] text-[#5b5853] lg:block">{review.text}</p>
        </blockquote>
        <div className="flex items-center justify-between gap-4">
          <figcaption className="flex items-center gap-2.5 lg:gap-3">
            <Avatar review={review} />
            <p className="text-[12px] leading-[1.4] whitespace-nowrap text-[#5b5853] lg:hidden">
              {review.name} · {review.city}&nbsp; <span aria-label="5 out of 5 stars">★★★★★</span>
            </p>
            <div className="hidden flex-col gap-0.5 leading-[1.4] whitespace-nowrap lg:flex">
              <p className="text-[14px] font-medium text-[#1f1d1a]">
                {review.name} · {review.city}
              </p>
              <p className="text-[12px] text-star">
                <span aria-label="5 out of 5 stars">★★★★★</span>&nbsp; Verified purchase
              </p>
            </div>
          </figcaption>
          <div className="hidden gap-2 lg:flex">
            <button
              type="button"
              aria-label="Previous review"
              onClick={() => step(-1)}
              className="flex size-10 items-center justify-center rounded-full border border-[#d2d0cc] transition-colors hover:border-[#1f1d1a]"
            >
              <Icon src={arrowLeft} />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={() => step(1)}
              className="flex size-10 items-center justify-center rounded-full bg-brand transition-colors hover:bg-[#5a2410]"
            >
              <Icon src={arrowRightWhite} />
            </button>
          </div>
        </div>
      </figure>
    </section>
  )
}

export default ClassicReviews
