import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import ButtonLink from '../components/Button'
import MobilePageBar from '../components/MobilePageBar'
import StoreProductCard from '../components/StoreProductCard'
import { formatPrice } from '../data/home'
import { getProduct, savingPercent } from '../data/products'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const secondary = `flex items-center justify-center rounded-[10px] border border-line bg-white font-semibold text-[#111] transition-colors hover:bg-[#f5f5f5] ${focusRing}`

// "Popular right now": catalogue products with the tag pills the design shows on them; prices and savings are the catalogue's.
const popular = [
  { slug: 'honeycomb-stainless-wok', name: 'Honeycomb Stainless Wok', tag: 'Best seller' },
  { slug: 'digital-air-fryer', tag: 'Deal' },
  { slug: 'stainless-electric-kettle' },
  { slug: '12-piece-dinner-set', tag: 'New' },
].flatMap(({ slug, ...shown }) => {
  const product = getProduct(slug)
  if (!product) return []
  const saving = savingPercent(product)
  return [{ ...product, tag: undefined, ...shown, discount: saving ? `-${saving}%` : undefined, image: product.photo?.src ?? product.image, blend: product.photo?.blend }]
})

// Shown inside the store layout for any address that matches no route.
function NotFound() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const search = (event) => {
    event.preventDefault()
    const term = query.trim()
    navigate(term ? `/search?q=${encodeURIComponent(term)}` : '/search')
  }

  return (
    <>
      <MobilePageBar title="Not found" backTo="/" />
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-8 lg:px-14 lg:pt-10 lg:pb-24">
        <section aria-labelledby="not-found-title" className="flex flex-col items-center gap-[18px] text-center lg:mx-auto lg:w-[520px] lg:max-w-full lg:gap-4 lg:pt-14 lg:pb-10">
          <p aria-hidden className="text-[72px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#e0e0e0] lg:text-[120px] lg:leading-[1.1] lg:tracking-[-0.02em]">
            404
          </p>
          <h1 id="not-found-title" className="text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.02em]">
            <span className="sr-only">Error 404: </span>
            We can’t find that page
          </h1>
          <p className="text-[15px] leading-[1.5] text-[#6b6b6b] lg:text-[16px]">
            The link may be old or the product may have sold out.<span className="hidden lg:inline"> Try searching, or head back to the shop.</span>
          </p>

          <form role="search" onSubmit={search} className="hidden w-[480px] max-w-full lg:block">
            <input
              type="search"
              aria-label="Search products"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products"
              autoComplete="off"
              enterKeyHint="search"
              className="w-full rounded-[10px] bg-[#f5f5f5] px-5 py-4 text-[15px] leading-[1.5] text-[#111] outline-none placeholder:text-[#6b6b6b] focus-visible:ring-2 focus-visible:ring-brand"
            />
          </form>

          <div className="flex w-full flex-col gap-[18px] lg:w-auto lg:flex-row lg:gap-2.5">
            <ButtonLink to="/" className="px-5 py-4 text-[15px] leading-[normal] lg:px-[22px] lg:py-3 lg:text-[14px] lg:leading-[1.5]">
              Go to homepage
            </ButtonLink>
            <Link to="/search" className={`${secondary} px-5 py-4 text-[15px] leading-[normal] lg:hidden`}>
              Search products
            </Link>
            <Link to="/collections/best-sellers" className={`${secondary} hidden px-[22px] py-3 text-[14px] leading-[1.5] lg:flex`}>
              Shop best sellers
            </Link>
          </div>
        </section>

        <section aria-labelledby="not-found-popular" className="flex flex-col gap-3 lg:gap-6 lg:border-t lg:border-line lg:pt-12">
          <h2 id="not-found-popular" className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
            Popular right now
          </h2>

          {/* Mobile: a short list of the first three. */}
          <ul className="flex flex-col gap-3 lg:hidden">
            {popular.slice(0, 3).map((product) => (
              <li key={product.slug}>
                <Link to={`/products/${product.slug}`} className={`flex items-center gap-3 rounded-[10px] ${focusRing}`}>
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5]">
                    <img src={product.image} alt="" loading="lazy" className={`absolute inset-0 size-full object-cover ${product.blend ? 'mix-blend-multiply' : ''}`} />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5 leading-[1.5]">
                    <span className="truncate text-[14px] font-semibold text-[#111]">{product.name}</span>
                    <span className="text-[13px] text-[#6b6b6b]">{formatPrice(product.price)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden max-w-[1328px] grid-cols-4 gap-6 lg:grid">
            {popular.map((product) => (
              <StoreProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

export default NotFound
