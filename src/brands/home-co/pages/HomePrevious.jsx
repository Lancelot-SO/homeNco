import { Link } from 'react-router'
import arrowRight16 from '../assets/icons/classic-arrow-right-16.svg'
import arrowUpRightWhite from '../assets/icons/classic-arrow-up-right-white-14.svg'
import chatIcon from '../assets/icons/classic-chat-20.svg'
import arrowRight12 from '../assets/icons/classic-m-arrow-right-12.svg'
import arrowRight15 from '../assets/icons/classic-m-arrow-right-15.svg'
import arrowRightWhite12 from '../assets/icons/classic-m-arrow-right-white-12.svg'
import phoneIcon from '../assets/icons/classic-phone-20.svg'
import returnsIcon from '../assets/icons/classic-returns-20.svg'
import truckIcon from '../assets/icons/classic-truck-20.svg'
import stageImage from '../assets/images/classic-starter-set-stage.png'
import ClassicDeal from '../components/ClassicDeal'
import ClassicFavourites from '../components/ClassicFavourites'
import ClassicHero from '../components/ClassicHero'
import ClassicMobileNav from '../components/ClassicMobileNav'
import ClassicReviews from '../components/ClassicReviews'
import Icon from '../../../shared/components/Icon'
import { useCart } from '../../../shared/context/cart'
import { formatPrice } from '../data/home'
import { whatsappDisplay } from '../data/storeDetails'
import { bestSellers, classicCategories, deal, instagram, offerBanner, offers, starterSet } from '../data/homeClassic'

const services = [
  { title: 'Same-day delivery in Accra', text: 'Order before 12pm, Mon–Sat', icon: truckIcon },
  { title: 'Pay your way', text: 'MoMo, Telecel Cash, AT Money or card', icon: phoneIcon },
  { title: '7-day returns', text: 'Unused items, easy pickup', icon: returnsIcon },
  { title: 'Help on WhatsApp', text: whatsappDisplay, icon: chatIcon },
]

const container = 'mx-auto max-w-[1728px] px-4 lg:px-10 2xl:px-14'
const heading = 'text-[30px] leading-none font-semibold tracking-[-0.03em] text-[#1f1d1a] lg:text-[32px] lg:leading-[normal] lg:tracking-[-0.02em]'
const scroller = 'flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
const brandButton = 'rounded-[10px] bg-brand font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410]'

function TrustLine() {
  return (
    <div className="px-3 pt-1 pb-3 lg:hidden">
      <p className="rounded-[10px] border border-line px-[14px] py-3 text-center text-[12px] leading-[normal] font-medium text-[#111]">
        Same-day in Accra&nbsp; ·&nbsp; MoMo &amp; card&nbsp; ·&nbsp; 7-day returns
      </p>
    </div>
  )
}

function ServiceStrip() {
  return (
    <section aria-label="Why shop with us" className={`${container} hidden pt-2 pb-3 lg:block`}>
      <ul className="grid grid-cols-2 gap-6 rounded-[14px] border border-line px-7 py-6 xl:flex xl:justify-between">
        {services.map((service) => (
          <li key={service.title} className="flex items-center gap-[14px]">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5]">
              <Icon src={service.icon} />
            </span>
            <span className="flex flex-col gap-0.5 leading-[normal]">
              <span className="text-[15px] font-semibold text-[#111]">{service.title}</span>
              <span className="text-[13px] text-[#6b6b6b]">{service.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Welcome() {
  return (
    <section className={`${container} hidden gap-10 pt-20 lg:flex xl:gap-20`}>
      <h2 className="w-[296px] shrink-0 text-[32px] leading-[1.12] font-semibold tracking-[-0.02em] text-[#1f1d1a]">
        Welcome to <br />
        HOME &amp; CO.
      </h2>
      <div className="flex min-w-0 flex-1 flex-col gap-4 leading-[1.5]">
        <p className="text-[20px] font-medium text-[#1f1d1a]">
          At HOME &amp; CO., we believe a beautiful home begins with the little things that make everyday living special.
        </p>
        <p className="text-[16px] text-[#5b5853]">
          From practical kitchen essentials and quality cookware to elegant dining pieces and smart home accessories, we bring together products
          designed to make your kitchen and home more functional, comfortable and stylish.
        </p>
      </div>
    </section>
  )
}

function SectionHead({ title, to }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className={heading}>{title}</h2>
      <Link to={to} className="flex items-center gap-1.5 text-[12px] leading-[1.4] whitespace-nowrap text-[#1f1d1a] hover:underline lg:text-[14px] lg:leading-[normal] lg:font-semibold">
        Shop all
        <Icon src={arrowRight12} className="lg:hidden" />
      </Link>
    </div>
  )
}

function ShopByCategory() {
  return (
    <section className="mx-auto flex max-w-[1728px] flex-col gap-7 pt-[34px] lg:px-10 lg:pt-20 2xl:px-14">
      <div className="hidden lg:block">
        <SectionHead title="Shop by category" to="/categories" />
      </div>
      <ul aria-label="Shop by category" className={`${scroller} gap-[18px] px-[22px] lg:gap-4 lg:overflow-visible lg:px-0`}>
        {classicCategories.map((category) => (
          <li key={category.slug} className="shrink-0 lg:min-w-0 lg:flex-1">
            <Link to={`/categories/${category.slug}`} className="group flex flex-col items-center gap-2.5 lg:items-stretch lg:gap-[14px]">
              <span className="relative block h-[108px] w-24 overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:hidden">
                <img src={category.tile} alt="" loading="lazy" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
              </span>
              <span className="hidden h-[316px] overflow-hidden rounded-[14px] bg-line lg:block">
                <img src={category.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 flex-col gap-0.5 leading-[normal]">
                  <span className="text-[14px] font-semibold text-[#1f1d1a] lg:truncate lg:text-[17px]">
                    <span className="lg:hidden">{category.shortName}</span>
                    <span className="hidden lg:inline">{category.name}</span>
                  </span>
                  <span className="hidden text-[13px] text-[#7a7772] lg:block">{category.count} products</span>
                </span>
                <span className="hidden size-9 shrink-0 items-center justify-center rounded-[10px] border border-[#d2d0cc] transition-colors group-hover:border-[#1f1d1a] lg:flex">
                  <Icon src={arrowRight16} />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function BestSellers() {
  const { addItem } = useCart()
  return (
    <section className={`${container} flex flex-col gap-[14px] pt-11 lg:gap-7 lg:pt-[68px]`}>
      <SectionHead title="Best sellers" to="/collections/best-sellers" />
      <div className={`${scroller} -mx-4 gap-2.5 px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 xl:gap-6`}>
        {bestSellers.map((product) => {
          const to = `/products/${product.slug}`
          return (
            <article
              key={product.slug}
              className={`relative flex w-[230px] shrink-0 flex-col gap-1.5 lg:w-auto lg:min-w-0 lg:flex-row lg:items-center lg:gap-4 lg:rounded-[14px] lg:bg-[#f5f5f5] lg:py-4 lg:pr-4 lg:pl-4 xl:gap-5 xl:pr-6 ${product.mobileOrder}`}
            >
              <Link to={to} aria-label={product.name} className="block size-[230px] shrink-0 overflow-hidden rounded-[14px] bg-line lg:size-[112px] lg:bg-white xl:size-[148px]">
                <img src={product.image} alt="" loading="lazy" className="size-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5 leading-[normal]">
                <span className="hidden rounded-md bg-white px-2 py-[3px] text-[11px] font-semibold text-[#111] lg:block">{product.tag}</span>
                <Link to={to} className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a] hover:text-brand lg:text-[16px] lg:leading-[normal] lg:font-semibold lg:text-[#111]">
                  <span className="lg:hidden">{product.shortName}</span>
                  <span className="hidden lg:inline">{product.name}</span>
                </Link>
                <p className="hidden text-[12px] font-medium text-[#6b6b6b] lg:block">
                  <span aria-hidden>★★★★★</span>&nbsp; <span className="sr-only">Rated </span>
                  {product.rating} ({product.reviews.toLocaleString('en-US')})
                </p>
                <p className="flex items-baseline gap-2 whitespace-nowrap">
                  <span className="text-[12px] leading-[1.4] text-[#5b5853] lg:text-[17px] lg:leading-[normal] lg:font-bold lg:text-[#111]">{formatPrice(product.price)}</span>
                  <s className="hidden text-[13px] text-[#6b6b6b] lg:inline">{formatPrice(product.oldPrice)}</s>
                </p>
                <button type="button" onClick={() => addItem(product)} aria-label={`Add ${product.name} to basket`} className={`${brandButton} mt-1 hidden px-4 py-[9px] text-[13px] leading-[normal] lg:block`}>
                  Add to basket
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

// Mobile-only list of categories. Rows take the highlighted look of the design on hover and focus.
function CategoryList() {
  return (
    <section className="px-4 pt-11 lg:hidden">
      <h2 className={heading}>Categories</h2>
      <ul className="mt-[14px]">
        {classicCategories.map((category) => (
          <li key={category.slug}>
            <Link
              to={`/categories/${category.slug}`}
              className="flex items-start justify-between border-t border-[#d2d0cc] py-[15px] text-[17px] leading-none font-medium tracking-[-0.01em] text-[#5b5853] transition-[padding] hover:pl-2.5 hover:font-bold hover:text-[#1f1d1a] focus-visible:pl-2.5 focus-visible:font-bold focus-visible:text-[#1f1d1a]"
            >
              {category.shortName}
              <Icon src={arrowRight15} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SaleBanner() {
  return (
    <section className="px-4 pt-11 lg:hidden">
      <Link to="/deals" className="relative flex h-[300px] flex-col items-start justify-end gap-1.5 overflow-hidden rounded-md bg-[#111] px-5 py-[22px]">
        <img src={deal.image} alt="" loading="lazy" className="absolute top-[14px] right-[14px] size-[150px] rounded-[14px] object-cover" />
        <h2 className="text-[40px] leading-[0.95] font-medium tracking-[-0.03em] text-white">
          Up to <br />
          30% off
        </h2>
        <span className="flex items-center gap-1.5 text-[14px] leading-[1.4] font-medium text-white">
          Shop the sale
          <Icon src={arrowRightWhite12} />
        </span>
      </Link>
    </section>
  )
}

function Offers() {
  return (
    <section className={`${container} hidden flex-col gap-7 pt-[35px] lg:flex`}>
      <h2 className={heading}>Offers</h2>
      <div className="flex gap-4">
        <div className="relative h-[640px] w-[34%] max-w-[520px] shrink-0 overflow-hidden rounded-[14px]">
          <img src={offerBanner.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#16090400] to-[#160904d9]" />
          <div className="absolute inset-x-6 bottom-12 flex flex-col items-start gap-3 leading-[normal] xl:inset-x-10">
            <p className="text-[12px] font-semibold text-[#e3e1dd]">{offerBanner.eyebrow}</p>
            <h3 className="max-w-[420px] text-[26px] font-semibold tracking-[-0.02em] text-white xl:text-[32px]">{offerBanner.title}</h3>
            <Link to={offerBanner.to} className={`${brandButton} px-5 py-3 text-[14px]`}>
              {offerBanner.action}
            </Link>
          </div>
        </div>
        <ul className="grid min-w-0 flex-1 grid-cols-2 grid-rows-2 gap-4">
          {offers.map((offer) => (
            <li key={offer.eyebrow} className="flex min-w-0 gap-3 overflow-hidden rounded-xl border border-line py-7 pl-7">
              <div className="flex min-w-0 flex-1 flex-col items-start justify-between gap-4">
                <div className="flex flex-col gap-2.5 leading-[normal] text-[#1f1d1a]">
                  <p className="text-[11px] font-bold">{offer.eyebrow}</p>
                  <h3 className="text-[22px] font-medium">{offer.title}</h3>
                </div>
                <Link to={offer.to} className={`${brandButton} px-4 py-2.5 text-[13px] leading-[normal]`}>
                  {offer.action}
                </Link>
              </div>
              <img src={offer.image} alt="" loading="lazy" className="w-[110px] shrink-0 rounded-l-2xl object-cover xl:w-[160px]" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function StarterSet() {
  const to = `/bundles/${starterSet.slug}`
  return (
    <section className="px-3 pt-11 lg:px-0 lg:pt-0.5">
      <div className="relative mx-auto h-[300px] max-w-[1728px] overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:h-[620px] lg:rounded-none">
        <img src={stageImage} alt="" loading="lazy" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
        <div className="absolute bottom-4 left-[14px] flex flex-col gap-1.5 rounded-[14px] border border-[#e7e5e1] bg-white px-[14px] py-3 lg:top-1/2 lg:bottom-auto lg:left-10 lg:-translate-y-1/2 lg:gap-2.5 lg:px-[22px] lg:py-5 2xl:left-[180px]">
          <div className="flex items-start gap-10">
            <div className="flex flex-col gap-1.5 lg:gap-1">
              <p className="text-[12px] leading-[1.4] text-[#5b5853]">{starterSet.note}</p>
              <h2 className="text-[20px] leading-none font-bold tracking-[-0.015em] whitespace-nowrap text-[#1f1d1a] lg:text-[30px] lg:tracking-[-0.02em]">
                <Link to={to} className="after:absolute after:inset-0 lg:after:hidden">
                  Full kitchen <br />
                  starter set
                </Link>
              </h2>
              <p className="hidden text-[13px] leading-[1.45] whitespace-nowrap text-[#5b5853] lg:block">{starterSet.text}</p>
            </div>
            <Link to={to} aria-label="View the full kitchen starter set" className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-[#1f1d1a] lg:flex">
              <Icon src={arrowUpRightWhite} />
            </Link>
          </div>
          <div className="flex items-center gap-[14px] lg:pt-1.5">
            <p className="text-[18px] leading-none font-bold tracking-[-0.01em] whitespace-nowrap text-[#1f1d1a] lg:text-[28px] lg:tracking-[-0.02em]">
              {formatPrice(starterSet.price)}
            </p>
            <Link
              to={to}
              className="hidden rounded-[10px] border border-[#d2d0cc] bg-white px-[22px] py-3 text-[14px] leading-none font-semibold whitespace-nowrap text-[#1f1d1a] transition-colors hover:border-[#1f1d1a] lg:block"
            >
              Buy now
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

function Instagram() {
  return (
    <section className="mx-auto hidden max-w-[1728px] flex-col items-center gap-5 pb-[53px] lg:flex">
      <p className="text-[12px] leading-[1.4] text-[#5b5853]">Instagram</p>
      <h2 className="text-[32px] leading-[1.12] font-semibold tracking-[-0.015em] text-[#1f1d1a]">
        <a href={instagram.url} target="_blank" rel="noreferrer" className="hover:text-brand">
          {instagram.handle}
        </a>
      </h2>
      <ul className="flex w-full gap-1.5">
        {instagram.photos.map((photo) => (
          <li key={photo.src} className="h-[260px] min-w-0 flex-1">
            <img src={photo.src} alt={photo.alt} loading="lazy" className="size-full object-cover" />
          </li>
        ))}
      </ul>
    </section>
  )
}

// "1.1 Home (previous layout)". The mobile and desktop designs share most sections but not all:
// sections that exist in only one of them are hidden at the other size.
function HomePrevious() {
  return (
    <>
      <ClassicHero />
      <TrustLine />
      <ServiceStrip />
      <Welcome />
      <ShopByCategory />
      <BestSellers />
      <CategoryList />
      <ClassicDeal />
      <SaleBanner />
      <Offers />
      <ClassicFavourites />
      <StarterSet />
      <ClassicReviews />
      <Instagram />
      {/* Room for the floating tab bar on mobile. */}
      <div className="h-[100px] lg:hidden" />
      <ClassicMobileNav />
    </>
  )
}

export default HomePrevious
