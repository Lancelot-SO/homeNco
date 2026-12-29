import { useId, useState } from 'react'
import { Link } from 'react-router'
import cartIcon from '../assets/icons/cart-white-16.svg'
import close10 from '../assets/icons/close-10.svg'
import close9 from '../assets/icons/close-9.svg'
import filterIcon from '../assets/icons/filter-16.svg'
import toggleOff from '../assets/icons/toggle-off-44.svg'
import toggleOn from '../assets/icons/toggle-on-44.svg'
import { filterOptions, sortOptions } from '../data/listings'
import { formatPrice } from '../data/home'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'
import Dialog, { Grabber } from './Dialog'
import FilterPanel from './FilterPanel'
import ListingCard from './ListingCard'
import ListingHero from './ListingHero'
import { activeChips, emptyFilters, isAnyPrice, matchesFilters, matchesQuery, toggleIn } from './listingFilters'
import MobilePageBar from './MobilePageBar'
import PromoTile from './PromoTile'

const container = 'mx-auto max-w-[1728px] lg:px-10 2xl:px-14'
const firstPage = 10
const nextPage = 12
// The bundle tile sits after this many products (two on mobile, six on desktop).
const promoAfter = { mobile: 2, desktop: 6 }

const initialState = { quick: 'all', query: '', sort: sortOptions[0].id, filters: emptyFilters, visible: firstPage }

function QuickFilters({ options, active, onChange }) {
  return (
    <div role="group" aria-label="Quick filters" className={`${container} flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pt-[14px] lg:flex-wrap lg:gap-2.5 lg:pt-5`}>
      {options.map((option) => {
        const selected = option.id === active
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`flex shrink-0 items-center gap-2.5 rounded-[10px] px-[14px] py-2 text-[13px] leading-none font-medium whitespace-nowrap transition-colors lg:py-[5px] lg:pr-4 lg:pl-[5px] lg:text-[14px] lg:font-normal ${
              selected ? 'bg-brand text-white' : 'bg-[#f5f5f5] text-ink hover:bg-line'
            }`}
          >
            <img src={option.thumb} alt="" className="hidden size-[34px] rounded-full object-cover lg:block" />
            {option.mobileLabel ? (
              <>
                <span className="lg:hidden">{option.mobileLabel}</span>
                <span className="hidden lg:inline">{option.label}</span>
              </>
            ) : (
              option.label
            )}
          </button>
        )
      })}
    </div>
  )
}

function AppliedChip({ chip, onRemove }) {
  return (
    <li className="shrink-0">
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter: ${chip.label}`}
        className="flex items-center gap-1 rounded-[10px] bg-[#f5f4f2] py-1 pr-2 pl-2.5 text-[12px] leading-[1.4] whitespace-nowrap text-ink hover:bg-line lg:gap-1.5 lg:py-[5px] lg:pl-3"
      >
        {chip.label}
        <Icon src={close10} mobileSrc={close9} />
      </button>
    </li>
  )
}

function ViewSwitch({ view, onChange }) {
  const item = 'rounded-[10px] px-[14px] py-[7px] text-[14px] leading-[1.4] font-medium whitespace-nowrap transition-colors'
  const idle = 'text-muted hover:text-ink'
  return (
    <div role="group" aria-label="View" className="flex gap-0.5 rounded-[10px] bg-[#f5f5f5] p-[3px]">
      {['Grid', 'List'].map((label) => {
        const id = label.toLowerCase()
        return (
          <button key={id} type="button" aria-pressed={view === id} onClick={() => onChange(id)} className={`${item} ${view === id ? 'bg-white text-ink' : idle}`}>
            {label}
          </button>
        )
      })}
      <Link to="/compare" className={`${item} ${idle}`}>
        Compare
      </Link>
    </div>
  )
}

function ListRow({ product }) {
  const { addItem } = useCart()
  const to = `/products/${product.slug}`
  return (
    <article className="flex items-center gap-5 rounded-[14px] border border-line p-3">
      <Link to={to} aria-label={product.name} className="relative size-[140px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5]">
        <img src={product.photo.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex items-center gap-2 text-[11px] leading-none font-semibold text-muted">
          {product.category}
          {product.tag && <span className="rounded-full bg-[#1f1d1a] px-2 py-[5px] text-white">{product.tag}</span>}
          {product.discount && <span className="rounded-full bg-[#a80000] px-2 py-[5px] tracking-[0.06em] text-white">{product.discount}</span>}
        </p>
        <Link to={to} className="text-[15px] leading-[1.35] font-semibold text-ink hover:text-brand">
          {product.name}
        </Link>
        <p className="flex items-center gap-1 text-[12px] leading-[1.4] whitespace-nowrap">
          <span className="text-star" aria-hidden>★★★★★</span>
          <span className="text-muted">
            <span className="sr-only">Rated </span>
            {product.rating} ({product.reviews.toLocaleString('en-US')})
          </span>
        </p>
        {!product.inStock && <p className="text-[12px] leading-[1.4] text-sale">Out of stock</p>}
      </div>
      <p className="flex flex-col items-end leading-[1.2] whitespace-nowrap">
        <span className="text-[18px] font-bold tracking-[-0.005em] text-ink">{formatPrice(product.price)}</span>
        {product.oldPrice && (
          <span className="text-[13px] text-muted">
            <span className="sr-only">was </span>
            {formatPrice(product.oldPrice)}
          </span>
        )}
      </p>
      <button
        type="button"
        aria-label={`Add ${product.name} to basket`}
        onClick={() => addItem(product)}
        className="shrink-0 rounded-[10px] bg-brand p-[11px] transition-colors hover:bg-[#5a2410]"
      >
        <Icon src={cartIcon} />
      </button>
    </article>
  )
}

const sheet = filterOptions.sheet
const sheetHeading = 'text-[13px] leading-[1.5] font-semibold text-[#6b6b6b]'

function SheetChips({ label, children }) {
  const id = useId()
  return (
    <>
      <h3 id={id} className={sheetHeading}>
        {label}
      </h3>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {children}
      </div>
    </>
  )
}

function SheetChip({ selected, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-[10px] border px-[14px] py-2 text-[13px] leading-[1.5] font-medium whitespace-nowrap transition-colors ${
        selected ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111]'
      }`}
    >
      {children}
    </button>
  )
}

// Mobile "Filter & sort" sheet: the same filters as the desktop panel, as tappable chips and switches.
function FilterSheet({ state, update, setFilters, resultCount, onClose }) {
  const titleId = useId()
  const { filters } = state
  const samePrice = (range) => filters.price[0] === range[0] && filters.price[1] === range[1]
  const anyPrice = filterOptions.pricePresets[0].range
  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[24px]">
      <div className="flex flex-col gap-[18px] px-5 pt-3 pb-6">
        <Grabber />
        <div className="flex items-start justify-between leading-[1.5] font-semibold whitespace-nowrap">
          <h2 id={titleId} className="text-[20px] text-[#111]">
            Filter & sort
          </h2>
          <button type="button" onClick={() => update({ filters: emptyFilters, sort: sortOptions[0].id })} className="text-[14px] text-[#6b6b6b] hover:text-ink">
            Reset
          </button>
        </div>

        <SheetChips label="Sort by">
          {sheet.sort.map((id) => (
            <SheetChip key={id} selected={state.sort === id} onClick={() => update({ sort: id })}>
              {sortOptions.find((option) => option.id === id).label}
            </SheetChip>
          ))}
        </SheetChips>

        {/* Tapping the selected price range again clears it. */}
        <SheetChips label="Price (GHS)">
          {sheet.price.map((option) => (
            <SheetChip
              key={option.id}
              selected={!isAnyPrice(filters.price) && samePrice(option.range)}
              onClick={() => setFilters((current) => ({ ...current, price: samePrice(option.range) ? anyPrice : option.range }))}
            >
              {option.label}
            </SheetChip>
          ))}
        </SheetChips>

        <SheetChips label="Size">
          {sheet.size.map((size) => (
            <SheetChip key={size} selected={filters.size.includes(size)} onClick={() => setFilters((current) => ({ ...current, size: toggleIn(current.size, size) }))}>
              {size}
            </SheetChip>
          ))}
        </SheetChips>

        <SheetChips label="Works on">
          {sheet.hob.map((id) => (
            <SheetChip key={id} selected={filters.hob.includes(id)} onClick={() => setFilters((current) => ({ ...current, hob: toggleIn(current.hob, id) }))}>
              {filterOptions.hob.find((option) => option.id === id).label}
            </SheetChip>
          ))}
        </SheetChips>

        {/* Groups beyond the 2.3 design, kept so mobile can filter on everything desktop can. */}
        {sheet.moreGroups.map((group) => (
          <SheetChips key={group.id} label={group.label}>
            {filterOptions[group.id].map((option) => (
              <SheetChip
                key={option.id}
                selected={filters[group.id].includes(option.id)}
                onClick={() => setFilters((current) => ({ ...current, [group.id]: toggleIn(current[group.id], option.id) }))}
              >
                {option.label}
              </SheetChip>
            ))}
          </SheetChips>
        ))}

        {/* Tapping the selected rating again clears it. */}
        <SheetChips label="Customer rating">
          {filterOptions.rating.map((option) => (
            <SheetChip key={option.id} selected={filters.rating === option.id} onClick={() => setFilters((current) => ({ ...current, rating: current.rating === option.id ? null : option.id }))}>
              {option.chip}
            </SheetChip>
          ))}
        </SheetChips>

        {sheet.toggles.map((id) => (
          <label key={id} className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-[15px] leading-[1.5] font-medium text-[#111]">{filterOptions.toggles.find((toggle) => toggle.id === id).label}</span>
            <input
              type="checkbox"
              role="switch"
              checked={filters[id]}
              onChange={() => setFilters((current) => ({ ...current, [id]: !current[id] }))}
              className="peer sr-only"
            />
            <span className="shrink-0 rounded-[10px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
              <Icon src={filters[id] ? toggleOn : toggleOff} />
            </span>
          </label>
        ))}

        <button type="button" onClick={onClose} className="rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white">
          Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
        </button>
      </div>
    </Dialog>
  )
}

// A whole listing page: banner, quick filters, search/sort/filter panel and the product grid.
// Used by New arrivals, Collection, Category and Shop; `listing` comes from data/listings.js.
// `initialQuick` pre-selects one of the listing's quick filters.
function ProductListing({ listing, initialQuick }) {
  const [state, setState] = useState(() => ({
    ...initialState,
    quick: listing.quickFilters.some((option) => option.id === initialQuick) ? initialQuick : 'all',
  }))
  const [view, setView] = useState('grid')
  const [sheetOpen, setSheetOpen] = useState(false)

  // Any change to what is listed starts again from the first page of results.
  const update = (patch) => setState((current) => ({ ...current, ...patch, visible: firstPage }))

  const setFilters = (updater) => setState((current) => ({ ...current, filters: updater(current.filters), visible: firstPage }))

  const quick = listing.quickFilters.find((option) => option.id === state.quick)
  const sort = sortOptions.find((option) => option.id === state.sort)
  const results = listing.products
    .filter((item) => quick.match(item) && matchesQuery(item, state.query) && matchesFilters(item, state.filters))
    .sort(sort.compare)
  const shown = results.slice(0, state.visible)
  const remaining = results.length - shown.length
  const chips = activeChips(state.filters)
  const narrowed = chips.length > 0 || state.query.trim() !== '' || state.quick !== 'all'
  const removeChip = (chip) => setFilters(chip.clear)
  const clearAll = () => update({ filters: emptyFilters, query: '' })

  const cells = shown.map((product) => <ListingCard key={product.slug} product={product} />)
  if (listing.promo && shown.length > 0) {
    // Insert the later one first so the earlier index stays valid.
    cells.splice(
      Math.min(promoAfter.desktop, shown.length),
      0,
      <PromoTile key="promo-desktop" promo={listing.promo} className="hidden min-h-[420px] lg:col-span-2 lg:block" />,
    )
    cells.splice(Math.min(promoAfter.mobile, shown.length), 0, <PromoTile key="promo-mobile" promo={listing.promo} className="col-span-2 h-[220px] lg:hidden" />)
  }

  return (
    <>
      <MobilePageBar title={listing.mobileTitle} />
      <ListingHero listing={listing} count={listing.products.length} />
      <QuickFilters options={listing.quickFilters} active={state.quick} onChange={(id) => update({ quick: id })} />

      <div className={`${container} hidden pt-5 lg:block`}>
        <FilterPanel
          query={state.query}
          onQuery={(query) => update({ query })}
          sort={state.sort}
          onSort={(id) => update({ sort: id })}
          filters={state.filters}
          onChange={setFilters}
          products={listing.products}
          resultCount={results.length}
        />
      </div>

      {/* Mobile: result count and applied filters on one scrolling line. */}
      <div className="flex [scrollbar-width:none] items-center gap-1.5 overflow-x-auto px-4 pt-3 lg:hidden">
        <p aria-live="polite" className="shrink-0 text-[14px] leading-[1.4] font-medium whitespace-nowrap text-ink">
          {results.length} {results.length === 1 ? 'result' : 'results'}
        </p>
        <ul aria-label="Applied filters" className="flex gap-1.5">
          {chips.map((chip) => (
            <AppliedChip key={chip.key} chip={chip} onRemove={() => removeChip(chip)} />
          ))}
        </ul>
      </div>

      {chips.length > 0 && (
        <div className={`${container} hidden items-center gap-2 pt-6 lg:flex`}>
          <ul aria-label="Applied filters" className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <AppliedChip key={chip.key} chip={chip} onRemove={() => removeChip(chip)} />
            ))}
          </ul>
          <button type="button" onClick={clearAll} className="text-[12px] leading-[1.4] whitespace-nowrap text-muted hover:text-ink hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className={`${container} hidden items-center justify-between pt-4 lg:flex`}>
        <p aria-live="polite" className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span className="text-[22px] leading-none font-bold tracking-[-0.01em] text-ink">{results.length}</span>
          <span className="text-[13px] leading-[1.45] text-[#5b5853]">
            {narrowed ? `${results.length === 1 ? 'result matches' : 'results match'} your filters` : 'products'}
          </span>
        </p>
        <ViewSwitch view={view} onChange={setView} />
      </div>

      <div className={`${container} px-3 pt-[14px] pb-10 lg:pt-5 lg:pb-24`}>
        {results.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-[16px] leading-[1.4] font-semibold text-ink">No products match your filters.</p>
            <button
              type="button"
              onClick={() => update({ filters: emptyFilters, query: '', quick: 'all' })}
              className="rounded-[10px] bg-brand px-5 py-[11px] text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#5a2410]"
            >
              Clear all filters
            </button>
          </div>
        ) : view === 'list' ? (
          <div className="hidden flex-col gap-3 lg:flex">
            {shown.map((product) => (
              <ListRow key={product.slug} product={product} />
            ))}
          </div>
        ) : null}

        {/* The list view is desktop only; mobile always shows the grid. */}
        {results.length > 0 && (
          <div className={`grid grid-cols-2 gap-x-2.5 gap-y-5 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-9 ${view === 'list' ? 'lg:hidden' : ''}`}>{cells}</div>
        )}

        {results.length > 0 && (
          <div className="flex flex-col items-center gap-3 pt-10">
            <p className="text-[13px] leading-[1.45] whitespace-nowrap text-muted">
              Showing {shown.length} of {results.length} products
            </p>
            <div
              role="progressbar"
              aria-label="Products shown"
              aria-valuemin={0}
              aria-valuemax={results.length}
              aria-valuenow={shown.length}
              className="h-[3px] w-[220px] overflow-hidden rounded-[4px] bg-[#e7e5e1]"
            >
              <div className="h-full bg-[#1f1d1a] transition-[width]" style={{ width: `${(shown.length / results.length) * 100}%` }} />
            </div>
            {remaining > 0 && (
              <button
                type="button"
                onClick={() => setState((current) => ({ ...current, visible: current.visible + nextPage }))}
                className="rounded-[10px] bg-brand px-5 py-[11px] text-[14px] leading-none font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410]"
              >
                Load {Math.min(nextPage, remaining)} more
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="sticky bottom-[26px] z-20 mx-auto mt-8 flex items-center gap-2 rounded-[10px] border border-line bg-brand px-5 py-[13px] text-[14px] leading-none font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_0_#0000002e] lg:hidden"
        >
          <Icon src={filterIcon} />
          Filter & sort
          {chips.length > 0 && (
            <span className="rounded-full bg-[#e3a400] px-[7px] py-px text-[12px] leading-[1.4] font-normal text-ink">
              <span className="sr-only">, </span>
              {chips.length}
              <span className="sr-only"> active</span>
            </span>
          )}
        </button>
      </div>

      {sheetOpen && <FilterSheet state={state} update={update} setFilters={setFilters} resultCount={results.length} onClose={() => setSheetOpen(false)} />}
    </>
  )
}

export default ProductListing
