import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import arrowUpRight from '../assets/icons/m-search-arrow-up-right-16.svg'
import clearIcon from '../assets/icons/m-search-clear-16.svg'
import fieldSearchIcon from '../assets/icons/m-search-field-18.svg'
import rowSearchIcon from '../assets/icons/m-search-row-16.svg'
import chevronDown from '../assets/icons/search-chevron-down-14.svg'
import Icon from '../../../shared/components/Icon'
import MobilePageBar from '../components/MobilePageBar'
import StoreProductCard from '../components/StoreProductCard'
import { formatPrice } from '../data/home'
import { whatsappNumber } from '../data/storeDetails'
import { correctSpelling, popularCategories, recentSearches, searchProducts, splitMatch, suggestPhrases, youMightLike } from '../data/search'

const searchUrl = (term) => `/search?q=${encodeURIComponent(term)}`

const container = 'mx-auto w-full max-w-[1728px] px-4 lg:px-10 2xl:px-14'
const grid = 'grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-3 lg:gap-x-6 lg:gap-y-8 xl:grid-cols-4 2xl:grid-cols-[repeat(auto-fill,314px)]'
const chip = 'rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors lg:px-4 lg:py-[9px] lg:leading-[normal]'
const chipOff = 'border-line bg-white text-[#111] hover:border-brand'
const chipOn = 'border-brand bg-brand text-white'
const mobileLabel = 'text-[13px] leading-[1.5] font-semibold text-[#6b6b6b]'

const sortOptions = [
  { id: 'best', label: 'Best match', note: 'showing best matches first' },
  { id: 'price-asc', label: 'Price: low to high', note: 'showing lowest price first', compare: (a, b) => a.price - b.price },
  { id: 'price-desc', label: 'Price: high to low', note: 'showing highest price first', compare: (a, b) => b.price - a.price },
  { id: 'rating', label: 'Top rated', note: 'showing top rated first', compare: (a, b) => b.rating - a.rating || b.reviews - a.reviews },
]

const toggles = [
  { id: 'under500', label: 'Under GHS 500', test: (product) => product.price < 500 },
  { id: 'inStock', label: 'In stock', test: (product) => product.inStock },
  { id: 'sameDay', label: 'Same-day in Accra', test: (product) => product.sameDay },
]

// Chips that run a search. `onPick` lets the mobile field follow the chosen term.
function TermChips({ terms, onPick, label, className = '' }) {
  return (
    <ul aria-label={label} className={`flex flex-wrap gap-2 ${className}`}>
      {terms.map((term) => (
        <li key={term} className="flex">
          <Link to={searchUrl(term)} onClick={() => onPick?.(term)} className={`${chip} ${chipOff}`}>
            {term}
          </Link>
        </li>
      ))}
    </ul>
  )
}

// Mobile search-entry screen: recent searches, live suggestions and popular categories.
function MobileEntry({ draft, onPick }) {
  const term = draft.trim()
  const products = searchProducts(term)
  const suggestions = term ? [term, ...suggestPhrases(term, 4).filter((phrase) => phrase !== term.toLowerCase())].slice(0, 4) : []

  return (
    <div className={`${container} flex flex-col gap-5 pb-10 lg:hidden`}>
      <section className="flex flex-col gap-2.5">
        <h2 className={mobileLabel}>Recent searches</h2>
        <TermChips terms={recentSearches} onPick={onPick} />
      </section>

      {suggestions.length > 0 && (
        <section className="flex flex-col">
          <h2 className={mobileLabel}>Suggestions</h2>
          <ul>
            {suggestions.map((phrase) => {
              const [before, match, after] = splitMatch(phrase, term)
              return (
                <li key={phrase} className="flex items-center gap-3">
                  <Link to={searchUrl(phrase)} onClick={() => onPick(phrase)} className="flex min-w-0 items-center gap-3 py-3 text-[15px] leading-[1.5] text-[#111]">
                    <Icon src={rowSearchIcon} />
                    <span className="truncate whitespace-pre">
                      {before}
                      <b className="font-semibold">{match}</b>
                      {after}
                    </span>
                  </Link>
                  <button type="button" aria-label={`Edit search “${phrase}”`} onClick={() => onPick(phrase, false)} className="shrink-0 py-3">
                    <Icon src={arrowUpRight} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <>
          <section className="flex flex-col gap-3">
            <h2 className={mobileLabel}>Products</h2>
            <ul className="flex flex-col gap-3">
              {products.slice(0, 3).map((product) => (
                <li key={product.slug}>
                  <Link to={`/products/${product.slug}`} className="flex items-center gap-3 leading-[1.5]">
                    <img src={product.image} alt="" className="size-14 shrink-0 rounded-[10px] bg-[#f5f5f5] object-cover" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-[14px] font-medium text-[#111]">{product.fullName ?? product.name}</span>
                      <span className="text-[13px] text-[#6b6b6b]">
                        {product.category} · {formatPrice(product.price)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <Link
            to={searchUrl(term)}
            onClick={() => onPick(term)}
            className="flex items-center justify-center rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] leading-[normal] font-semibold text-[#111]"
          >
            See all {products.length} results
          </Link>
        </>
      )}

      <section className="flex flex-col gap-2.5">
        <h2 className={mobileLabel}>Popular categories</h2>
        <TermChips terms={popularCategories.filter((name) => name !== 'Blenders')} onPick={onPick} />
      </section>
    </div>
  )
}

function Results({ query, products }) {
  const [category, setCategory] = useState('All')
  const [active, setActive] = useState([])
  const [sort, setSort] = useState('best')
  const sortOption = sortOptions.find((option) => option.id === sort)

  const categories = [...new Set(products.map((product) => product.category))]
  const count = (name) => products.filter((product) => product.category === name).length
  const shown = products
    .filter((product) => category === 'All' || product.category === category)
    .filter((product) => toggles.every((toggle) => !active.includes(toggle.id) || toggle.test(product)))
  if (sortOption.compare) shown.sort(sortOption.compare)

  const toggle = (id) => setActive((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]))
  const clearFilters = () => {
    setCategory('All')
    setActive([])
  }

  return (
    <div className={`${container} flex flex-col gap-[18px] pt-2 pb-10 lg:gap-8 lg:pt-10 lg:pb-24`}>
      <div className="flex flex-col gap-1.5">
        <p className="hidden text-[13px] leading-[normal] text-[#6b6b6b] lg:block">
          <Link to="/" className="hover:text-brand">Home</Link> / Search
        </p>
        <h1 className="text-[22px] leading-[1.5] font-semibold break-words text-[#111] lg:text-[40px] lg:leading-[1.1] lg:tracking-[-0.02em]">Results for “{query}”</h1>
        <p aria-live="polite" className="text-[13px] leading-[normal] text-[#6b6b6b] lg:text-[15px]">
          {shown.length} {shown.length === 1 ? 'product' : 'products'} · {sortOption.note}
        </p>
      </div>

      <div role="group" aria-label="Filter results" className="flex flex-wrap items-center gap-2">
        {['All', ...categories].map((name) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)} className={`${chip} ${category === name ? chipOn : chipOff}`}>
            {name} ({name === 'All' ? products.length : count(name)})
          </button>
        ))}
        {toggles.map((item) => (
          <button key={item.id} type="button" aria-pressed={active.includes(item.id)} onClick={() => toggle(item.id)} className={`${chip} ${active.includes(item.id) ? chipOn : chipOff}`}>
            {item.label}
          </button>
        ))}
        <span className="hidden flex-1 lg:block" />
        {/* The native select sits invisibly over the chip so it opens the platform's own picker. */}
        <label className={`${chip} ${chipOff} relative flex items-center gap-3 focus-within:border-brand`}>
          <span>Sort: {sortOption.label}</span>
          <Icon src={chevronDown} />
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort results" className="absolute inset-0 size-full cursor-pointer opacity-0">
            {sortOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {shown.length > 0 ? (
        <div className={grid}>
          {shown.map((product) => (
            <StoreProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-line p-5 lg:items-center lg:p-12">
          <p className="text-[15px] leading-[1.5] font-medium text-[#4a4a4a] lg:text-[17px]">No products match these filters.</p>
          <button type="button" onClick={clearFilters} className={`${chip} ${chipOff}`}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}

function YouMightLike() {
  return (
    <section className="flex flex-col gap-[18px] lg:gap-6">
      <h2 className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">You might like</h2>
      <div className={grid}>
        {youMightLike.map((product) => (
          <StoreProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  )
}

function NoResults({ query }) {
  const correction = correctSpelling(query)
  const desktopChips = popularCategories.filter((name) => name !== 'Kettles')

  return (
    <div className={`${container} flex flex-col gap-[18px] pt-2 pb-10 lg:gap-7 lg:pt-10 lg:pb-24`}>
      <div className="flex flex-col items-start gap-2.5 rounded-xl border border-line bg-white p-5 lg:items-center lg:gap-[14px] lg:p-12 lg:text-center">
        <h1 className="max-w-full text-[22px] leading-[1.5] font-semibold break-words text-[#111] lg:text-[36px] lg:leading-[1.1] lg:tracking-[-0.02em]">No results for “{query}”</h1>
        {correction && (
          <p className="text-[15px] leading-[1.5] font-medium text-[#4a4a4a] lg:text-[17px]">
            Did you mean{' '}
            <Link to={searchUrl(correction.query)} className="font-semibold text-[#111] underline [text-decoration-skip-ink:none] [text-underline-position:from-font]">
              {correction.query}
            </Link>
            ?
            <span className="hidden lg:inline">
              {' '}
              ({correction.count} {correction.count === 1 ? 'product' : 'products'})
            </span>
          </p>
        )}
        <p className="text-[13px] leading-[1.5] text-[#6b6b6b] lg:text-[15px]">
          <span className="lg:hidden">Check the spelling or try a category.</span>
          <span className="hidden lg:inline">Try a shorter word, check the spelling, or browse a category.</span>
        </p>
        <TermChips terms={desktopChips} label="Popular categories" className="hidden lg:flex" />
        <p className="hidden items-center gap-2.5 text-[14px] leading-[1.5] lg:flex">
          <span className="text-[#4a4a4a]">Looking for something we don’t stock?</span>
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="font-semibold text-[#111] hover:text-brand">
            Ask us on WhatsApp
          </a>
        </p>
      </div>
      <TermChips terms={desktopChips.filter((name) => name !== 'Storage')} label="Popular categories" className="lg:hidden" />
      <YouMightLike />
    </div>
  )
}

// Desktop view of /search without a query (mobile shows the search-entry screen instead).
function Browse() {
  return (
    <div className={`${container} hidden flex-col gap-8 pt-10 pb-24 lg:flex`}>
      <div className="flex flex-col gap-1.5">
        <p className="text-[13px] leading-[normal] text-[#6b6b6b]">
          <Link to="/" className="hover:text-brand">Home</Link> / Search
        </p>
        <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">Search</h1>
        <p className="text-[15px] leading-[normal] text-[#6b6b6b]">Type in the search box above, or start from a popular category.</p>
      </div>
      <TermChips terms={popularCategories} label="Popular categories" />
      <YouMightLike />
    </div>
  )
}

function SearchView({ query }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(query)
  // On mobile the entry screen replaces the results while the field is empty or being edited.
  const editing = !query || draft.trim() !== query
  const products = searchProducts(query)

  const onSubmit = (event) => {
    event.preventDefault()
    const q = draft.trim()
    if (q) navigate(searchUrl(q))
  }
  const onCancel = () => (query ? setDraft(query) : navigate(-1))
  // Picking a term fills the field; unless `run` is false the surrounding link also runs the search.
  const onPick = (term, run = true) => setDraft(run ? term.trim() : `${term} `)

  return (
    <>
      {!editing && <MobilePageBar title="Search" />}
      <form onSubmit={onSubmit} role="search" className={`${container} flex items-center gap-2.5 pb-5 lg:hidden ${editing ? 'pt-5' : 'pt-2'}`}>
        <div className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-[#f5f5f5] px-4 py-3">
          <Icon src={fieldSearchIcon} />
          <input
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 bg-transparent text-[15px] leading-[1.5] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b] [&::-webkit-search-cancel-button]:hidden"
          />
          {draft && (
            <button type="button" aria-label="Clear search" onClick={() => setDraft('')}>
              <Icon src={clearIcon} />
            </button>
          )}
        </div>
        {editing && (
          <button type="button" onClick={onCancel} className="text-[14px] leading-[1.5] font-semibold whitespace-nowrap text-[#111]">
            Cancel
          </button>
        )}
      </form>

      {editing && <MobileEntry draft={draft} onPick={onPick} />}
      <div className={editing ? 'hidden lg:block' : ''}>
        {!query ? <Browse /> : products.length > 0 ? <Results query={query} products={products} /> : <NoResults query={query} />}
      </div>
    </>
  )
}

function Search() {
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  // Keyed by the query so filters and the mobile field start fresh for every search.
  return <SearchView key={query} query={query} />
}

export default Search
