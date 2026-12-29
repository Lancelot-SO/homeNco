import { useEffect, useRef, useState } from 'react'
import chevronRight from '../assets/icons/classic-chevron-right-17.svg'
import Icon from '../../../shared/components/Icon'
import StoreProductCard from './StoreProductCard'
import { favouriteTabs } from '../data/homeClassic'

const arrowButton =
  'flex size-10 items-center justify-center rounded-full border border-[#d2d0cc] transition-colors hover:border-[#1f1d1a] disabled:opacity-40 disabled:hover:border-[#d2d0cc]'

// Tabbed product carousel ("Customer favourites" on desktop, "Bestsellers this month" on mobile).
function ClassicFavourites() {
  const [tabId, setTabId] = useState(favouriteTabs[0].id)
  // `start`/`size` are the scrolled-to position and visible share of the track, from 0 to 1.
  const [track, setTrack] = useState({ start: 0, size: 1 })
  const scroller = useRef(null)
  const tab = favouriteTabs.find((item) => item.id === tabId)

  const measure = () => {
    const element = scroller.current
    if (!element) return
    setTrack({ start: element.scrollLeft / element.scrollWidth, size: Math.min(1, element.clientWidth / element.scrollWidth) })
  }

  useEffect(() => {
    const element = scroller.current
    element.scrollLeft = 0
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [tabId])

  const scrollBy = (direction) => {
    const element = scroller.current
    const card = element.firstElementChild
    element.scrollBy({ left: direction * (card.offsetWidth + 12), behavior: 'smooth' })
  }

  const atStart = track.start < 0.005
  const atEnd = track.start + track.size > 0.995

  return (
    <section className="mx-auto flex max-w-[1728px] flex-col gap-[14px] px-4 pt-11 lg:gap-7 lg:px-10 lg:py-20 2xl:px-14">
      <div className="flex items-center justify-between gap-6">
        <div className="flex flex-col gap-3">
          <h2 className="text-[22px] leading-[1.2] font-medium tracking-[-0.015em] text-[#1f1d1a] lg:text-[32px] lg:leading-none lg:font-semibold lg:tracking-[-0.02em]">
            <span className="lg:hidden">Bestsellers this month</span>
            <span className="hidden lg:inline">Customer favourites</span>
          </h2>
          <p className="hidden max-w-[560px] text-[15px] leading-[normal] text-[#5b5853] lg:block">
            Discover some of our most-loved home and kitchen essentials. Explore practical everyday products and beautiful finds that deserve a
            place in your home.
          </p>
        </div>
        <div role="tablist" aria-label="Customer favourites" className="hidden shrink-0 gap-1.5 lg:flex">
          {favouriteTabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === tabId}
              onClick={() => setTabId(item.id)}
              className={`rounded-[10px] px-[14px] py-2 text-[14px] leading-[1.4] font-medium whitespace-nowrap transition-colors ${
                item.id === tabId ? 'bg-[#f6f5f3] text-[#1f1d1a]' : 'text-[#5b5853] hover:text-[#1f1d1a]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scroller}
        onScroll={measure}
        className="-mx-4 flex snap-x scroll-px-4 gap-2.5 overflow-x-auto px-4 [scrollbar-width:none] lg:-mx-10 lg:scroll-px-10 lg:gap-3 lg:px-10 2xl:-mx-14 2xl:scroll-px-14 2xl:px-14 [&::-webkit-scrollbar]:hidden"
      >
        {tab.products.map((product) => (
          <StoreProductCard key={product.slug} product={product} className="w-[180px] shrink-0 snap-start lg:w-[300px]" />
        ))}
      </div>

      <div className="hidden items-center justify-between lg:flex">
        <div aria-hidden className="relative h-0.5 w-[200px] overflow-hidden bg-[#e7e5e1]">
          <div className="absolute inset-y-0 bg-[#1f1d1a]" style={{ left: `${track.start * 100}%`, width: `${track.size * 100}%` }} />
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous products" disabled={atStart} onClick={() => scrollBy(-1)} className={arrowButton}>
            <Icon src={chevronRight} className="rotate-180" />
          </button>
          <button type="button" aria-label="Next products" disabled={atEnd} onClick={() => scrollBy(1)} className={arrowButton}>
            <Icon src={chevronRight} />
          </button>
        </div>
      </div>
    </section>
  )
}

export default ClassicFavourites
