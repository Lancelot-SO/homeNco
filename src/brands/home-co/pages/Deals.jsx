import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import Countdown from '../components/Countdown'
import ListingCard from '../components/ListingCard'
import MobilePageBar from '../components/MobilePageBar'

import { bundles, deals, dealsHero, dealTabs } from '../data/listings'
import { useSiteContent } from '../data/siteContent'
import { formatPrice } from '../data/home'
import { useCart } from '../../../shared/context/cart'

function Hero() {
  // A sale staff have scheduled brings its own wording and a countdown to its end.
  const { sale } = useSiteContent()
  const end = useMemo(() => (sale?.endsAt ? new Date(sale.endsAt) : null), [sale])
  return (
    <section className="flex flex-col gap-2.5 overflow-hidden rounded-[14px] bg-[#111] p-5 lg:flex-row lg:items-center lg:gap-10 lg:py-6 lg:pr-6 lg:pl-10 xl:pl-14">
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5 lg:gap-4">
        <p className="rounded-[10px] bg-sale px-2.5 py-[5px] text-[11px] leading-[1.5] font-semibold whitespace-nowrap text-white lg:px-3 lg:py-1.5 lg:text-[12px]">
          {sale ? 'Limited time' : dealsHero.tag}
        </p>
        <h1 className="text-[32px] leading-[1.04] font-semibold tracking-[-0.015em] text-white lg:text-[40px] xl:text-[56px] xl:whitespace-nowrap">
          {sale ? (
            <span className="block xl:whitespace-normal">{sale.title}</span>
          ) : (
            <>
              <span className="block">{dealsHero.title}</span>
              <span className="block">{dealsHero.highlight}</span>
            </>
          )}
        </h1>
        <p className="max-w-[440px] text-[14px] leading-[1.5] text-[#b3b3b3] lg:text-[16px]">{(sale ? sale.text : '') || dealsHero.text}</p>
        {end && <Countdown end={end} label="Time left in the sale" />}
      </div>
      <img
        src={dealsHero.image}
        alt=""
        className="h-[180px] w-full shrink-0 rounded-[14px] object-cover lg:h-[360px] lg:w-[360px] xl:w-[460px]"
      />
    </section>
  )
}

function Tabs({ active, onChange }) {
  return (
    <div role="group" aria-label="Filter deals" className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
      {dealTabs.map((tab) => {
        const selected = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.id)}
            className={`shrink-0 rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors lg:px-4 lg:py-[9px] ${
              selected ? 'border-[#111] bg-[#111] text-white' : 'border-line bg-white text-[#111] hover:border-[#111]'
            }`}
          >
            {tab.mobileLabel ? (
              <>
                <span className="lg:hidden">{tab.mobileLabel}</span>
                <span className="hidden lg:inline">{tab.label}</span>
              </>
            ) : (
              tab.label
            )}
            {tab.id === 'all' && ` (${deals.length})`}
          </button>
        )
      })}
    </div>
  )
}

function BundleCard({ bundle }) {
  const { addItem } = useCart()
  return (
    <article className="flex items-center gap-[14px] rounded-[12px] border border-line bg-white p-3 lg:gap-6 lg:p-4">
      <img
        src={bundle.image}
        alt=""
        loading="lazy"
        className="size-[88px] shrink-0 rounded-[14px] bg-[#f5f5f5] object-cover lg:size-[180px]"
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1 leading-[1.5] lg:gap-2">
        <p className="text-[11px] font-semibold text-[#6b6b6b] lg:rounded-[6px] lg:bg-white lg:px-2.5 lg:py-1 lg:text-[#111]">
          Bundle · save {bundle.saving}
        </p>
        <h3 className="text-[16px] font-semibold text-[#111] lg:text-[22px]">
          <Link to={`/bundles/${bundle.slug}`} className="hover:text-brand">
            {bundle.name}
          </Link>
        </h3>
        <p className="hidden text-[14px] text-[#6b6b6b] lg:block">{bundle.text}</p>
        <p className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-[15px] font-bold text-[#111] lg:text-[20px]">{formatPrice(bundle.price)}</span>
          <s className="hidden text-[14px] text-[#6b6b6b] lg:inline">{formatPrice(bundle.oldPrice)}</s>
        </p>
        <button
          type="button"
          onClick={() => addItem(...bundle.line)}
          disabled={!bundle.inStock}
          aria-label={`Add ${bundle.name} bundle to basket`}
          className="hidden rounded-[10px] bg-brand px-6 py-[14px] text-[14px] font-semibold text-white transition-colors hover:bg-[#5a2410] lg:block"
        >
          {bundle.inStock ? 'Add bundle' : 'Out of stock'}
        </button>
      </div>
    </article>
  )
}

function Deals() {
  const [tabId, setTabId] = useState('all')
  const tab = dealTabs.find((item) => item.id === tabId)
  const products = tab.bundlesOnly ? [] : deals.filter(tab.match)

  return (
    <>
      <MobilePageBar title="Deals" />
      <div className="mx-auto flex max-w-[1728px] flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-8 lg:px-10 lg:pt-10 lg:pb-24 2xl:px-14">
        <Hero />
        <Tabs active={tabId} onChange={setTabId} />

        {!tab.bundlesOnly &&
          (products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
              {products.map((product) => (
                <ListingCard key={product.slug} product={product} />
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-[14px] text-muted">No deals in this group right now.</p>
          ))}

        {bundles.length > 0 && (
        <section aria-labelledby="deals-bundles" className="flex flex-col gap-5 lg:pt-6">
          <h2 id="deals-bundles" className="sr-only text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111] lg:not-sr-only">
            Save more with bundles
          </h2>
          <div className="grid gap-[18px] lg:grid-cols-2 lg:gap-6">
            {bundles.map((bundle) => (
              <BundleCard key={bundle.slug} bundle={bundle} />
            ))}
          </div>
        </section>
        )}
      </div>
    </>
  )
}

export default Deals
