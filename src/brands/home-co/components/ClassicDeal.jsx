import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import arrowRight from '../assets/icons/classic-arrow-right-15.svg'
import Icon from '../../../shared/components/Icon'
import { formatPrice } from '../data/home'
import { deal } from '../data/homeClassic'

// The deal ends at the end of the coming Sunday (local time).
function secondsLeft() {
  const now = new Date()
  const end = new Date(now)
  end.setDate(now.getDate() + ((7 - now.getDay()) % 7))
  end.setHours(23, 59, 59, 999)
  return Math.max(0, Math.floor((end - now) / 1000))
}

const pad = (value) => String(value).padStart(2, '0')

function ClassicDeal() {
  const [left, setLeft] = useState(secondsLeft)

  useEffect(() => {
    const timer = setInterval(() => setLeft(secondsLeft()), 1000)
    return () => clearInterval(timer)
  }, [])

  const units = [
    { label: 'Days', value: Math.floor(left / 86400) },
    { label: 'Hours', value: Math.floor(left / 3600) % 24 },
    { label: 'Mins', value: Math.floor(left / 60) % 60 },
    { label: 'Secs', value: left % 60 },
  ]

  return (
    <section className="mx-auto hidden max-w-[1728px] px-10 pt-20 lg:block 2xl:px-14">
      <div className="flex items-center gap-12 overflow-hidden rounded-[14px] bg-[#111] py-6 pr-6 pl-10 2xl:pl-14">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-[18px]">
          <p className="rounded-[10px] bg-sale px-3 py-1.5 text-[12px] leading-[normal] font-semibold whitespace-nowrap text-white">{deal.tag}</p>
          <h2 className="text-[36px] leading-[1.05] font-semibold tracking-[-0.025em] text-white xl:text-[44px]">{deal.name}</h2>
          <p className="max-w-[440px] text-[16px] leading-[normal] text-[#b3b3b3]">{deal.text}</p>
          <p className="flex items-baseline gap-3 whitespace-nowrap">
            <span className="text-[32px] leading-[1.05] font-bold tracking-[-0.025em] text-white">{formatPrice(deal.price)}</span>
            <s className="text-[16px] leading-[normal] text-[#b3b3b3]">{formatPrice(deal.oldPrice)}</s>
          </p>
          <div role="timer" aria-label="Time left on this deal" className="flex gap-2.5">
            {units.map((unit) => (
              <div key={unit.label} className="flex size-[72px] flex-col items-center justify-center gap-0.5 rounded-[14px] border border-white/15 bg-white/10 leading-[normal]">
                <span className="text-[24px] font-bold text-white tabular-nums">{pad(unit.value)}</span>
                <span className="text-[11px] font-medium text-[#b3b3b3]">{unit.label}</span>
              </div>
            ))}
          </div>
          <Link
            to={`/products/${deal.slug}`}
            className="flex items-center gap-1.5 rounded-[10px] bg-white px-7 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-line"
          >
            Shop the deal
            <Icon src={arrowRight} />
          </Link>
        </div>
        <img src={deal.image} alt="" loading="lazy" className="h-[420px] w-[40%] max-w-[520px] shrink-0 rounded-[14px] object-cover" />
      </div>
    </section>
  )
}

export default ClassicDeal
