import { useState } from 'react'
import { Link } from 'react-router'
import arrowUpRight from '../assets/icons/classic-m-arrow-up-right-12.svg'
import Icon from '../../../shared/components/Icon'
import { formatPrice } from '../data/home'
import { heroSlides } from '../data/homeClassic'

const buttonBase = 'rounded-[10px] px-[26px] py-[15px] text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors'

// Hero of the previous home layout. The dots switch slides on desktop; the mobile design has no dots.
function ClassicHero() {
  const [index, setIndex] = useState(0)
  const slide = heroSlides[index]
  const to = `/products/${slide.slug}`

  return (
    <section className="mx-auto flex max-w-[1728px] gap-6 px-3 pt-1 lg:px-10 lg:pt-6 lg:pb-10 2xl:px-14">
      <div className="hidden w-[40%] max-w-[640px] shrink-0 flex-col items-start justify-center gap-5 rounded-xl border border-line p-10 lg:flex lg:h-[560px] 2xl:p-14">
        <h1 className="max-w-[500px] text-[44px] leading-[1.06] font-semibold tracking-[-0.025em] text-[#111] 2xl:text-[56px]">
          Beautiful living starts at home.
        </h1>
        <p className="max-w-[470px] text-[17px] leading-[1.5] text-[#4a4a4a]">
          Kitchen essentials, cookware, dining pieces and home accessories, chosen for everyday Ghanaian homes and delivered to your door.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/shop" className={`${buttonBase} bg-brand text-white hover:bg-[#5a2410]`}>
            Shop now
          </Link>
          <Link to="/categories" className={`${buttonBase} border border-line bg-white text-[#111] hover:border-[#111]`}>
            Browse categories
          </Link>
        </div>
        <p className="text-[13px] leading-[normal] font-medium text-[#6b6b6b]">
          <span className="text-[#e8a317]" aria-hidden>★</span> 4.8 from 3,200+ reviews&nbsp; ·&nbsp; Pay with MoMo or card&nbsp; ·&nbsp; 7-day returns
        </p>
      </div>

      <div className="relative h-[520px] min-w-0 flex-1 overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:h-[560px]">
        <img key={slide.image} src={slide.image} alt="" className="absolute inset-0 size-full object-cover" />

        {/* Mobile: headline card and product chip over the photo. */}
        <div className="absolute top-[14px] left-[14px] flex flex-col items-start gap-3 rounded-[14px] border border-white/70 bg-white px-4 py-[14px] lg:hidden">
          <h1 className="text-[20px] leading-[1.05] font-bold tracking-[-0.015em] text-[#1f1d1a]">
            Crafted to outlast <br />
            trends.
          </h1>
          <Link to="/shop" className="rounded-[10px] bg-brand px-4 py-[9px] text-[14px] leading-none font-semibold text-white">
            Shop now
          </Link>
        </div>
        <Link
          to={to}
          className="absolute top-[230px] right-3 flex items-center gap-2.5 rounded-[14px] border border-line bg-white py-2 pr-3 pl-2 whitespace-nowrap min-[390px]:right-auto min-[390px]:left-[114px] lg:hidden"
        >
          <span className="relative size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5]">
            <img src={slide.thumb ?? slide.image} alt="" className={`absolute inset-0 size-full object-cover ${slide.thumb ? 'mix-blend-multiply' : ''}`} />
          </span>
          <span className="flex flex-col gap-px">
            <span className="text-[12px] leading-[1.4] text-[#5b5853]">{slide.note}</span>
            <span className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">{slide.shortName}</span>
            <span className="text-[15px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatPrice(slide.price)}</span>
          </span>
          <span className="flex size-[26px] items-center justify-center self-start rounded-full bg-white">
            <Icon src={arrowUpRight} />
          </span>
        </Link>

        {/* Desktop: slider dots and product label. */}
        <div role="tablist" aria-label="Featured products" className="absolute top-9 left-8 hidden gap-1.5 lg:flex">
          {heroSlides.map((item, itemIndex) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={`Show ${item.name}`}
              onClick={() => setIndex(itemIndex)}
              className={`h-2 rounded transition-all ${itemIndex === index ? 'w-6 bg-[#111]' : 'w-2 bg-[#ccc] hover:bg-[#999]'}`}
            />
          ))}
        </div>
        <Link
          to={to}
          className="absolute right-4 bottom-[34px] hidden flex-col gap-0.5 rounded-[14px] border border-line bg-white px-[18px] py-[14px] leading-[normal] whitespace-nowrap transition-colors hover:border-[#111] lg:flex"
        >
          <span className="text-[12px] font-medium text-[#6b6b6b]">{slide.label}</span>
          <span className="text-[16px] font-semibold text-[#111]">{slide.name}</span>
          <span className="text-[12px] font-medium text-[#6b6b6b]">
            <span className="text-[#e8a317]" aria-hidden>★★★★★</span>&nbsp; {slide.rating} · {slide.reviews.toLocaleString('en-US')} reviews
          </span>
        </Link>
      </div>
    </section>
  )
}

export default ClassicHero
