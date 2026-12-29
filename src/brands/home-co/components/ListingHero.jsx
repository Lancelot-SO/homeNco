import { useState } from 'react'
import { Link } from 'react-router'

// Banner at the top of a product listing: a bordered card on mobile, a tinted band on desktop.
function ListingHero({ listing, count }) {
  const [saved, setSaved] = useState(false)
  const longTitle = listing.mobileTitle.length > 14
  return (
    <section className="px-3 pt-1 lg:bg-[#f9f7f5] lg:px-0 lg:pt-[29px] lg:pb-6">
      <div className="mx-auto max-w-[1728px] lg:px-10 2xl:px-14">
        <div className="relative flex h-[190px] flex-col justify-end gap-[14px] overflow-hidden rounded-[12px] border border-line bg-white pr-[165px] pb-[23px] pl-[17px] lg:h-[300px] lg:justify-center lg:gap-2.5 lg:border-0 lg:bg-transparent lg:pr-[460px] lg:pb-0 lg:pl-10">
          <nav aria-label="Breadcrumb" className="hidden lg:block">
            <ol className="flex items-center gap-[7px] text-[12px] leading-[1.4] whitespace-nowrap text-[#6b6b6b]">
              {listing.breadcrumbs.map((crumb, index) => (
                <li key={crumb.label} className="flex items-center gap-[7px]">
                  {index > 0 && <span aria-hidden>/</span>}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-ink hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={index === listing.breadcrumbs.length - 1 ? 'page' : undefined}>{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className={`font-semibold tracking-[-0.015em] text-[#111] lg:text-[52px] lg:leading-[1.04] lg:whitespace-nowrap ${longTitle ? 'text-[26px] leading-[1.12]' : 'text-[min(32px,8.2vw)] leading-[1.12]'}`}>
            <span className="lg:hidden">{listing.mobileTitle}</span>
            <span className="hidden lg:block">{listing.title}</span>
            <span className="hidden text-brand lg:block">{listing.highlight}</span>
          </h1>
          <p className="pl-0.5 text-[12px] leading-[1.4] text-[#6b6b6b] lg:pl-0 lg:text-[16px] lg:leading-[1.5]">
            <span className="lg:hidden">{listing.mobileSubtitle(count)}</span>
            <span className="hidden lg:inline">{listing.subtitle(count)}</span>
          </p>
          {/* Some banners use a tighter product shot in the small mobile tile. */}
          {listing.mobileImage && <img src={listing.mobileImage} alt="" className="absolute top-[19px] right-[11px] size-[150px] rounded-[14px] object-cover lg:hidden" />}
          <img
            src={listing.image}
            alt=""
            className={`absolute top-[19px] right-[11px] size-[150px] rounded-[14px] object-cover lg:top-3 lg:h-[276px] lg:w-[435px] ${listing.mobileImage ? 'hidden lg:block' : ''} ${
              listing.imageInset ? 'lg:right-0 2xl:right-[336px]' : 'lg:right-0'
            }`}
          />
          {listing.saveSearch && (
            <button
              type="button"
              aria-pressed={saved}
              onClick={() => setSaved((value) => !value)}
              className="absolute top-[22px] right-0 hidden rounded-[10px] bg-[#111]/45 px-4 py-[9px] text-[14px] leading-[1.4] font-medium whitespace-pre text-[#6b6b6b] transition-colors hover:bg-[#111]/55 lg:block"
            >
              {saved ? '✓  Search saved' : '+  Save this search'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

export default ListingHero
