import { useState } from 'react'
import { Link } from 'react-router'
import arrowRight21 from '../assets/icons/arrow-right-ink-21.svg'
import arrowRight17 from '../assets/icons/m-arrow-right-ink-17.svg'
import Icon from '../../../shared/components/Icon'
import MobilePageBar from '../components/MobilePageBar'
import { allCategories, collections, toSlug, totalProducts } from '../data/categories'

const matches = (category, query) =>
  [category.name, category.shortName ?? '', ...category.types].some((text) => text.toLowerCase().includes(query))

function SearchField({ value, onChange, className = '' }) {
  return (
    <label className={`relative block rounded-[10px] bg-[#f5f5f5] ${className}`}>
      <span className="sr-only">Search categories</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-[10px] bg-transparent px-4 py-[13px] text-[15px] leading-[1.5] text-[#111] outline-none focus-visible:ring-2 focus-visible:ring-brand lg:h-12 lg:px-5 lg:py-0 lg:text-[14px]"
      />
      {/* The placeholder wording differs between the mobile and desktop designs. */}
      {!value && (
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[15px] text-[#6b6b6b] lg:left-5 lg:text-[14px]">
          <span className="lg:hidden">Search {totalProducts} products</span>
          <span className="hidden lg:inline">Search categories</span>
        </span>
      )}
    </label>
  )
}

function CategoryTile({ category }) {
  const to = `/categories/${category.slug}`
  return (
    <li className="flex min-w-0 flex-col gap-2 lg:gap-[14px]">
      <Link to={to} className="group flex flex-col gap-2 lg:gap-[14px]">
        <span className="block aspect-[172/150] w-full overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:aspect-[426/300]">
          <img src={category.image} alt="" loading="lazy" className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        </span>
        <span className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 flex-col gap-2 leading-[1.5] lg:gap-0.5">
            <span className="truncate text-[15px] font-semibold text-[#111] lg:text-[20px]">
              <span className="lg:hidden">{category.shortName ?? category.name}</span>
              <span className="hidden lg:inline">{category.name}</span>
            </span>
            <span className="text-[12px] text-[#6b6b6b] lg:text-[13px]">{category.count} products</span>
          </span>
          <Icon src={arrowRight21} className="hidden transition-transform group-hover:translate-x-1 lg:block" />
        </span>
      </Link>
      <ul className="hidden flex-wrap gap-2 lg:flex">
        {category.types.map((type) => (
          <li key={type}>
            <Link
              to={`${to}?type=${toSlug(type)}`}
              className="block rounded-[10px] bg-[#f5f5f5] px-3 py-1.5 text-[12px] leading-[1.5] font-medium whitespace-nowrap text-[#111] transition-colors hover:bg-line"
            >
              {type}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  )
}

function Collections() {
  return (
    <section className="flex flex-col gap-2.5 lg:gap-5 lg:pt-6">
      <h2 className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">Collections</h2>
      <ul className="grid gap-2.5 lg:max-w-[1272px] lg:grid-cols-4 lg:gap-6">
        {collections.map((collection) => (
          <li key={collection.name} className="min-w-0">
            <Link
              to={collection.to}
              className={`flex items-center gap-3 border-b border-line py-[14px] transition-colors lg:h-[160px] lg:p-6 ${
                collection.featured
                  ? 'lg:rounded-[14px] lg:border-[#111] lg:bg-[#111] lg:hover:bg-[#262626]'
                  : 'lg:rounded-xl lg:border lg:hover:border-[#111]'
              }`}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5] lg:gap-1.5">
                <span className={`text-[15px] font-medium text-[#111] lg:text-[20px] lg:font-semibold ${collection.featured ? 'lg:text-white' : ''}`}>
                  {collection.name}
                </span>
                <span className={`text-[12px] text-[#6b6b6b] lg:text-[14px] ${collection.featured ? 'lg:text-[#b3b3b3]' : ''}`}>
                  <span className="lg:hidden">{collection.mobileText ?? collection.text}</span>
                  <span className="hidden lg:inline">{collection.text}</span>
                </span>
              </span>
              <Icon src={arrowRight17} className="lg:hidden" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Categories() {
  const [search, setSearch] = useState('')
  const query = search.trim().toLowerCase()
  const visible = query ? allCategories.filter((category) => matches(category, query)) : allCategories

  return (
    <>
      <MobilePageBar title="Shop by category" />
      <div className="mx-auto flex max-w-[1728px] flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-7 lg:px-10 lg:pt-10 lg:pb-24 2xl:px-14">
        <div className="flex items-center gap-3">
          <div className="hidden min-w-0 flex-1 flex-col gap-1.5 lg:flex">
            <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
              <Link to="/" className="hover:text-brand">Home</Link> / <Link to="/shop" className="hover:text-brand">Shop</Link>
            </nav>
            <h1 className="text-[52px] leading-[1.04] font-semibold tracking-[-0.015em] text-[#111]">
              Everything Your <br />
              <span className="text-brand">Home Needs.</span>
            </h1>
            <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">{totalProducts} products for every corner of the kitchen and home</p>
          </div>
          <h1 className="sr-only lg:hidden">Shop by category</h1>
          <SearchField value={search} onChange={setSearch} className="w-full lg:w-[360px] lg:shrink-0" />
        </div>

        {visible.length > 0 ? (
          <ul aria-label="Categories" className="grid grid-cols-2 gap-x-[14px] gap-y-[18px] lg:max-w-[1326px] lg:grid-cols-3 lg:gap-6">
            {visible.map((category) => (
              <CategoryTile key={category.slug} category={category} />
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-[14px] bg-[#f5f5f5] px-5 py-10 text-center text-[15px] text-[#6b6b6b]">
            No categories match “{search.trim()}”.{' '}
            <button type="button" onClick={() => setSearch('')} className="font-semibold text-brand hover:underline">
              Clear search
            </button>
          </p>
        )}

        <Collections />
      </div>
    </>
  )
}

export default Categories
