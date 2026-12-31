import { Link } from 'react-router'
import arrowBrand13 from '../assets/icons/arrow-right-brand-13.svg'
import arrowWhite15 from '../assets/icons/arrow-right-white-15.svg'
import cardIcon from '../assets/icons/card-22.svg'
import chat20 from '../assets/icons/chat-20.svg'
import chat22 from '../assets/icons/chat-22.svg'
import check20 from '../assets/icons/check-20.svg'
import check22 from '../assets/icons/check-22.svg'
import arrowBrand11 from '../assets/icons/m-arrow-right-brand-11.svg'
import arrowWhite14 from '../assets/icons/m-arrow-right-white-14.svg'
import chat15 from '../assets/icons/m-chat-15.svg'
import check15 from '../assets/icons/m-check-15.svg'
import truck15 from '../assets/icons/m-truck-15.svg'
import truck20 from '../assets/icons/truck-20.svg'
import truck22 from '../assets/icons/truck-22.svg'
import bundleImage from '../assets/images/bundle.png'
import heroImage from '../assets/images/hero.png'
import ButtonLink from '../components/Button'
import Icon from '../../../shared/components/Icon'
import Photo from '../../../shared/components/Photo'
import ProductSection from '../components/ProductSection'
import SectionHeading from '../components/SectionHeading'
import { bundle, categories, featuredProducts, formatPrice, newArrivals, reviews } from '../data/home'
import { defaultContent, defaultHeroMobileText, useSiteContent } from '../data/siteContent'

const trustPoints = [
  { label: 'Fast Delivery', icon: truck20, mobileIcon: truck15 },
  { label: 'Secure Payments', icon: check20, mobileIcon: check15 },
  { label: 'WhatsApp Support', mobileLabel: 'Support', icon: chat20, mobileIcon: chat15 },
]

const services = [
  { title: 'Carefully Selected', text: 'Useful and stylish products for everyday home needs.', icon: check22 },
  { title: 'Easy Payments', text: 'Mobile money and card payments.', icon: cardIcon },
  { title: 'Convenient Delivery', text: 'Delivered to your chosen address.', icon: truck22 },
  { title: 'Customer Support', text: 'Help with products, orders and shopping.', icon: chat22 },
]

const container = 'mx-auto max-w-[1728px] px-4 lg:px-10 2xl:px-[72px]'

// The hero's words, button and picture are set in the admin (Content → Hero). A headline with a comma breaks
// there, and what follows the comma is drawn in the brand colour.
function Hero() {
  const { hero } = useSiteContent()
  const comma = hero.title.indexOf(', ')
  const [lead, accent] = comma > 0 ? [hero.title.slice(0, comma + 1), hero.title.slice(comma + 2)] : [hero.title, '']
  // Short lines stay on one line each, as designed; longer ones may wrap.
  const short = Math.max(lead.length, accent.length) <= 24
  return (
    <section className="relative flex flex-col bg-[#f9f7f5] pb-7 lg:h-[680px] lg:justify-center lg:bg-white lg:px-10 lg:py-[72px] 2xl:px-24">
      <img src={hero.image ?? heroImage} alt="" className="h-[280px] w-full object-cover lg:absolute lg:inset-0 lg:h-full" />
      <div className="relative flex flex-col items-start gap-[14px] px-5 pt-[34px] lg:gap-5 lg:self-start lg:rounded-3xl lg:bg-white/95 lg:px-11 lg:py-10 lg:drop-shadow-[0_12px_20px_#00000024]">
        <h1 className={`text-[32px] leading-[1.08] font-bold tracking-[-0.01em] text-ink lg:text-[54px] lg:leading-[1.02] lg:tracking-[-0.02em] ${short ? 'lg:whitespace-nowrap' : 'lg:max-w-[640px]'}`}>
          {lead}
          {accent && (
            <>
              {' '}
              <br className="hidden lg:block" />
              <span className="text-brand">{accent}</span>
            </>
          )}
        </h1>
        <p className="text-[15px] leading-[1.45] text-body lg:w-[470px] lg:text-[17px]">
          <span className="lg:hidden">{hero.text === defaultContent.hero.text ? defaultHeroMobileText : hero.text}</span>
          <span className="hidden lg:inline">{hero.text}</span>
        </p>
        <ButtonLink to={hero.link} className="px-6 py-[13px] text-[15px] leading-[normal] lg:px-[26px] lg:py-[14px]">
          {hero.button}
          <Icon src={arrowWhite15} />
        </ButtonLink>
        <ul className="flex flex-wrap items-center gap-x-[14px] gap-y-2 lg:gap-x-[22px] lg:pt-4">
          {trustPoints.map((point, index) => (
            <li key={point.label} className="flex items-center gap-x-[14px] lg:gap-x-[22px]">
              {index > 0 && <span className="hidden h-5 w-px bg-[#d9d9d9] lg:block" />}
              <span className="flex items-center gap-[5px] text-[12px] leading-[normal] font-medium whitespace-nowrap text-body lg:gap-2 lg:text-[14px] lg:text-[#666]">
                <Icon src={point.icon} mobileSrc={point.mobileIcon} />
                <span className="lg:hidden">{point.mobileLabel ?? point.label}</span>
                <span className="hidden lg:inline">{point.label}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Categories() {
  return (
    <section aria-label="Shop by category" className={`${container} grid grid-cols-3 gap-2.5 py-6 lg:gap-[18px] lg:py-8 xl:grid-cols-6`}>
      {categories.map((category) => (
        <Link
          key={category.slug}
          to={`/categories/${category.slug}`}
          className="group flex min-w-0 flex-col items-center gap-1.5 rounded-xl bg-tile px-2 py-3 lg:gap-3 lg:rounded-[14px] lg:px-[18px] lg:py-5"
        >
          <Photo photo={category.photo} className="h-[70px] w-full lg:h-[150px]" />
          <p className="text-[13px] leading-[normal] font-medium whitespace-nowrap text-ink lg:text-[17px]">
            <span className="lg:hidden">{category.shortName}</span>
            <span className="hidden lg:inline">{category.name}</span>
          </p>
          <p className="flex items-center gap-[3px] text-[11px] leading-[normal] font-medium whitespace-nowrap text-brand group-hover:underline lg:gap-1 lg:text-[13px]">
            Shop Now
            <Icon src={arrowBrand13} mobileSrc={arrowBrand11} />
          </p>
        </Link>
      ))}
    </section>
  )
}

function BundleBanner() {
  return (
    <section className={`${container} py-2 lg:py-6`}>
      <div className="flex flex-col-reverse overflow-hidden rounded-[18px] bg-[#f9f6f2] lg:h-[420px] lg:flex-row lg:items-center lg:rounded-3xl">
        <div className="flex flex-1 flex-col items-start gap-2.5 px-5 py-[22px] lg:gap-4 lg:px-10 lg:py-0 2xl:px-16">
          <h2 className="text-[26px] leading-[1.08] font-bold tracking-[-0.01em] text-ink lg:text-[36px] lg:leading-[1.04] lg:tracking-[-0.015em] xl:text-[48px] xl:whitespace-nowrap">
            Set Up Your Kitchen <br className="hidden lg:block" />
            <span className="text-brand">In One Go.</span>
          </h2>
          <p className="text-[14px] leading-[1.45] text-body lg:max-w-[460px] lg:text-[17px] lg:leading-[1.5]">
            <span className="lg:hidden">Wok, frying pan, utensil set and stockpot. Save 15% on the set.</span>
            <span className="hidden lg:inline">
              Wok, frying pan, utensil set and stockpot in one bundle. Save 15% when you buy the set.
            </span>
          </p>
          <p className="flex items-center gap-2.5 leading-[normal] whitespace-nowrap">
            <span className="text-[22px] font-bold text-ink lg:text-[28px]">{formatPrice(bundle.price)}</span>
            <s className="text-[11px] text-muted lg:text-[16px]">{formatPrice(bundle.oldPrice)}</s>
            <span className="hidden rounded-full bg-[#e5f5eb] px-2.5 py-1 text-[12px] font-semibold text-[#027a48] lg:block">
              Save {formatPrice(bundle.oldPrice - bundle.price)}
            </span>
          </p>
          <ButtonLink to="/bundles/kitchen-starter" className="w-full py-[13px] text-[14px] leading-[normal] lg:w-auto lg:px-[26px] lg:py-[14px] lg:text-[15px]">
            Shop the Bundle
            <Icon src={arrowWhite15} mobileSrc={arrowWhite14} />
          </ButtonLink>
        </div>
        <img src={bundleImage} alt="" loading="lazy" className="h-[200px] w-full shrink-0 object-cover lg:h-full lg:w-1/2 lg:max-w-[800px]" />
      </div>
    </section>
  )
}

function Reviews({ heading }) {
  return (
    <section className={`${container} flex flex-col gap-[14px] py-6 lg:gap-8 lg:py-14`}>
      <SectionHeading title={heading} rulesOnMobile={false}>
        <p className="flex items-center gap-1.5 text-[13px] leading-[normal] whitespace-nowrap lg:gap-2">
          <span className="text-star lg:text-[16px]" aria-hidden>★★★★★</span>
          <span className="font-medium text-body lg:text-[15px]">
            4.8 <span className="hidden lg:inline">out of 5 </span>from 3,200+ reviews
          </span>
        </p>
      </SectionHeading>
      <div className="grid gap-[14px] lg:grid-cols-3 lg:gap-[18px]">
        {reviews.map((review) => (
          <figure key={review.name} className={`flex-col gap-2.5 rounded-2xl bg-tile p-[18px] lg:gap-[18px] lg:rounded-[18px] lg:p-7 ${review.desktopOnly ? 'hidden lg:flex' : 'flex'}`}>
            <p className="text-[13px] leading-[normal] text-star lg:text-[16px]" aria-label="5 out of 5 stars">★★★★★</p>
            <blockquote className="text-[15px] leading-[1.45] font-medium text-ink lg:text-[18px]">“{review.quote}”</blockquote>
            <figcaption className="leading-[normal]">
              <p className="text-[12px] text-muted lg:hidden">
                {review.name} · {review.city} · Verified purchase
              </p>
              <div className="hidden items-center gap-3 lg:flex">
                <Photo photo={review.photo} background="bg-white" className="size-11 shrink-0 rounded-[10px]" />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <p className="text-[14px] font-semibold text-ink">
                    {review.name} · {review.city}
                  </p>
                  <p className="truncate text-[12px] text-muted">Verified purchase · {review.product}</p>
                </div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

// The banners set in the admin (Content → Banners): the large one beside the rest. With none live, the designed
// bundle banner shows instead.
function Offers({ offers }) {
  if (!offers.length) return <BundleBanner />
  const large = offers.find((offer) => offer.large) ?? offers[0]
  const rest = offers.filter((offer) => offer !== large)
  return (
    <section aria-label="Offers and collections" className={`${container} flex flex-col gap-3 py-2 lg:flex-row lg:gap-[18px] lg:py-6`}>
      <div className={`relative flex min-h-[300px] flex-col justify-end overflow-hidden rounded-[18px] bg-[#2b1208] lg:min-h-[460px] lg:rounded-3xl ${rest.length ? 'lg:w-[38%] lg:shrink-0' : 'w-full'}`}>
        {large.image && <img src={large.image} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-b from-[#16090400] to-[#160904d9]" />
        <div className="relative flex flex-col items-start gap-2.5 p-5 lg:gap-3 lg:p-9">
          <h2 className="text-[24px] leading-[1.1] font-bold tracking-[-0.01em] text-white lg:text-[34px]">{large.title}</h2>
          {large.text && <p className="max-w-[420px] text-[14px] leading-[1.45] text-[#ece9e4] lg:text-[16px]">{large.text}</p>}
          <ButtonLink to={large.link} className="px-5 py-3 text-[14px] leading-[normal]">
            {large.button}
            <Icon src={arrowWhite15} mobileSrc={arrowWhite14} />
          </ButtonLink>
        </div>
      </div>
      {rest.length > 0 && (
        <ul className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2 lg:gap-[18px]">
          {rest.map((offer) => (
            <li key={offer.title} className="flex min-w-0 gap-3 overflow-hidden rounded-[18px] bg-[#f9f6f2] py-5 pl-5 lg:py-7 lg:pl-7">
              <div className="flex min-w-0 flex-1 flex-col items-start justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[18px] leading-[1.15] font-bold text-ink lg:text-[22px]">{offer.title}</h3>
                  {offer.text && <p className="text-[13px] leading-[1.45] text-body lg:text-[14px]">{offer.text}</p>}
                </div>
                <Link to={offer.link} className="flex items-center gap-1.5 text-[13px] leading-[normal] font-semibold text-brand hover:underline lg:text-[14px]">
                  {offer.button}
                  <Icon src={arrowBrand13} mobileSrc={arrowBrand11} />
                </Link>
              </div>
              {offer.image && <img src={offer.image} alt="" loading="lazy" className="w-[96px] shrink-0 rounded-l-2xl object-cover lg:w-[150px]" />}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Services() {
  return (
    <section aria-label="Why shop with us" className="hidden bg-[#f3f3f2] lg:block">
      <ul className={`${container} grid grid-cols-2 gap-[18px] py-10 xl:grid-cols-4`}>
        {services.map((service) => (
          <li key={service.title} className="flex items-center gap-[14px]">
            <span className="shrink-0 rounded-full bg-white p-3">
              <Icon src={service.icon} />
            </span>
            <span className="flex flex-col gap-[3px] leading-[normal]">
              <span className="text-[16px] font-semibold text-ink">{service.title}</span>
              <span className="text-[13px] text-body">{service.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Home() {
  // How the homepage is titled in the tab and in search results (admin: Content → Search & social).
  const { seo, sections, offers } = useSiteContent()
  // Each section the shop can show, by the key the admin lists it under (Content → Homepage).
  const blocks = {
    hero: () => <Hero />,
    categories: () => <Categories />,
    favourites: ({ heading }) => (
      <ProductSection
        title={heading ?? 'Kitchen Favourites'}
        subtitle="Top-quality essentials our customers keep coming back for."
        mobileSubtitle="Essentials our customers love."
        actionLabel="View All Products"
        actionTo="/shop"
        products={featuredProducts}
      />
    ),
    offers: () => <Offers offers={offers} />,
    'just-landed': ({ heading }) => (
      <ProductSection
        title={heading ?? 'Just Landed'}
        subtitle="Fresh in this month, from cookware to clever kitchen tools."
        mobileSubtitle="Fresh in this month."
        actionLabel="See What’s New"
        actionTo="/new-arrivals"
        products={newArrivals}
      />
    ),
    reviews: ({ heading }) => <Reviews heading={heading ?? 'Loved in Homes Across Ghana'} />,
    why: () => <Services />,
  }
  return (
    <>
      <title>{seo.title}</title>
      {seo.description && <meta name="description" content={seo.description} />}
      {sections.map((section) => {
        const Block = blocks[section.key]
        return Block ? <Block key={section.key} heading={section.heading} /> : null
      })}
    </>
  )
}

export default Home
