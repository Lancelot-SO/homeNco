import { useId, useState } from 'react'
import checkIcon from '../assets/icons/check-white-11.svg'
import chevron12 from '../assets/icons/chevron-down-12.svg'
import chevron14 from '../assets/icons/chevron-down-14.svg'
import chevronWhite12 from '../assets/icons/chevron-down-white-12.svg'
import radioOff from '../assets/icons/filter-radio-off.svg'
import radioOn from '../assets/icons/filter-radio-on.svg'
import showAllIcon from '../assets/icons/filter-show-all-12.svg'
import toggleOff from '../assets/icons/filter-toggle-off.svg'
import toggleOn from '../assets/icons/filter-toggle-on.svg'
import searchIcon from '../assets/icons/search-16.svg'
import { filterOptions, priceBounds, sortOptions } from '../data/listings'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'
import { activeChips, emptyFilters, isAnyPrice, toggleIn } from './listingFilters'

const focusRing = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand'
const rowText = 'min-w-0 flex-1 text-[13px] leading-[1.45] text-ink'
const visibleCategories = 5

function GroupHeading({ children, id }) {
  return (
    <p id={id} className="text-[11px] leading-none font-semibold whitespace-nowrap text-muted">
      {children}
    </p>
  )
}

function CheckRow({ label, count, checked, onChange }) {
  return (
    <label className="flex w-full cursor-pointer items-center gap-2.5">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded-[4px] ${focusRing} ${
          checked ? 'bg-[#1f1d1a]' : 'border border-[#d2d0cc]'
        }`}
      >
        {checked && <Icon src={checkIcon} />}
      </span>
      <span className={`${rowText} whitespace-pre-wrap`}>{label}</span>
      {count !== undefined && <span className="text-[12px] leading-[1.4] text-muted">{count}</span>}
    </label>
  )
}

function RadioRow({ name, label, checked, onChange }) {
  return (
    <label className="flex w-full cursor-pointer items-center gap-2.5">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className={`shrink-0 rounded-full ${focusRing}`}>
        <Icon src={checked ? radioOn : radioOff} />
      </span>
      <span className={rowText}>{label}</span>
    </label>
  )
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-between gap-3">
      <span className="text-[13px] leading-[1.45] text-ink">{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className={`shrink-0 rounded-full ${focusRing}`}>
        <Icon src={checked ? toggleOn : toggleOff} />
      </span>
    </label>
  )
}

const thumb =
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-[#1f1d1a] [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-[#1f1d1a] [&::-moz-range-thumb]:bg-white'

// Two range inputs stacked on one track; only their thumbs take pointer events.
function PriceSlider({ value, onChange }) {
  const { min, max, step } = priceBounds
  const [low, high] = value
  const position = (amount) => `calc(9px + (100% - 18px) * ${(amount - min) / (max - min)})`
  const input = `pointer-events-none absolute inset-0 m-0 h-5 w-full appearance-none bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${thumb}`

  return (
    <div className="relative h-5 w-[260px] max-w-full">
      <div className="absolute inset-x-0 top-2 h-[3px] bg-[#e7e5e1]" />
      <div className="absolute top-2 h-[3px] bg-[#1f1d1a]" style={{ left: position(low), right: `calc(100% - ${position(high)})` }} />
      <input
        type="range"
        aria-label="Minimum price"
        min={min}
        max={max}
        step={step}
        value={low}
        onChange={(event) => onChange([Math.min(Number(event.target.value), high - step), high])}
        className={input}
      />
      <input
        type="range"
        aria-label="Maximum price"
        min={min}
        max={max}
        step={step}
        value={high}
        onChange={(event) => onChange([low, Math.max(Number(event.target.value), low + step)])}
        className={input}
      />
    </div>
  )
}

function PriceBox({ label, amount }) {
  return (
    <div className="flex w-[110px] flex-col rounded-[10px] border border-[#e7e5e1] px-3 py-[7px] whitespace-nowrap">
      <span className="text-[11px] leading-none font-semibold text-muted">{label}</span>
      <output className="text-[14px] leading-[1.4] font-medium text-ink">{formatPrice(amount)}</output>
    </div>
  )
}

// The filter groups. `products` (the unfiltered listing) supplies the counts.
// `onChange` takes an updater, (filters) => filters, so quick successive changes never work from stale state.
// Lays out as four columns in the desktop panel and as one column in the mobile sheet.
export function FilterGroups({ filters, onChange, products, className = '' }) {
  const [showAllCategories, setShowAllCategories] = useState(false)
  const radioName = useId()
  const set = (patchOf) => onChange((current) => ({ ...current, ...patchOf(current) }))
  const countOf = (field, id) => products.filter((item) => item[field] === id).length
  const column = 'flex min-w-0 flex-1 flex-col items-start gap-[11px]'
  const categories = showAllCategories ? filterOptions.category : filterOptions.category.slice(0, visibleCategories)

  const checkList = (group, options, field) =>
    options.map((option) => (
      <CheckRow
        key={option.id}
        label={option.label}
        count={field ? countOf(field, option.id) : undefined}
        checked={filters[group].includes(option.id)}
        onChange={() => set((current) => ({ [group]: toggleIn(current[group], option.id) }))}
      />
    ))

  return (
    <div className={className}>
      <div className={column}>
        <GroupHeading>Category</GroupHeading>
        {checkList('category', categories, 'type')}
        <button
          type="button"
          aria-expanded={showAllCategories}
          onClick={() => setShowAllCategories((value) => !value)}
          className="flex items-center gap-1.5 text-[12px] leading-[1.4] whitespace-nowrap text-ink hover:underline"
        >
          {showAllCategories ? 'Show fewer' : `Show all ${filterOptions.category.length}`}
          <Icon src={showAllIcon} />
        </button>
        <GroupHeading>Brand</GroupHeading>
        {checkList('brand', filterOptions.brand, 'brand')}
      </div>

      <div className={column}>
        <GroupHeading>Price (GHS)</GroupHeading>
        <PriceSlider value={filters.price} onChange={(price) => set(() => ({ price }))} />
        <div className="flex items-center gap-2">
          <PriceBox label="Min" amount={filters.price[0]} />
          <span className="text-[14px] leading-[1.5] text-muted">—</span>
          <PriceBox label="Max" amount={filters.price[1]} />
        </div>
        {filterOptions.pricePresets.map((preset) => (
          <RadioRow
            key={preset.id}
            name={radioName}
            label={preset.label}
            checked={filters.price[0] === preset.range[0] && filters.price[1] === preset.range[1]}
            onChange={() => set(() => ({ price: preset.range }))}
          />
        ))}
        <GroupHeading>Customer rating</GroupHeading>
        {filterOptions.rating.map((option) => (
          <CheckRow
            key={option.id}
            label={option.label}
            checked={filters.rating === option.id}
            onChange={() => set((current) => ({ rating: current.rating === option.id ? null : option.id }))}
          />
        ))}
      </div>

      <div className={column}>
        <GroupHeading>Hob type</GroupHeading>
        {checkList('hob', filterOptions.hob)}
        <GroupHeading>Features</GroupHeading>
        {checkList('features', filterOptions.features)}
      </div>

      <div className={column}>
        <GroupHeading>Colour</GroupHeading>
        <div className="flex gap-2.5">
          {filterOptions.colour.map((colour) => {
            const selected = filters.colour.includes(colour.id)
            return (
              <button
                key={colour.id}
                type="button"
                aria-label={colour.label}
                title={colour.label}
                aria-pressed={selected}
                onClick={() => set((current) => ({ colour: toggleIn(current.colour, colour.id) }))}
                style={{ backgroundColor: colour.hex }}
                className={`size-6 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  selected ? 'ring-2 ring-[#1f1d1a]' : 'border border-[#e7e5e1]'
                }`}
              />
            )
          })}
        </div>
        <GroupHeading>Size</GroupHeading>
        <div className="flex w-full flex-wrap gap-1.5">
          {filterOptions.size.map((size) => {
            const selected = filters.size.includes(size.id)
            return (
              <button
                key={size.id}
                type="button"
                aria-pressed={selected}
                onClick={() => set((current) => ({ size: toggleIn(current.size, size.id) }))}
                className={`rounded-[10px] border px-[11px] py-1.5 text-[12px] leading-[1.4] whitespace-nowrap text-ink ${
                  selected ? 'border-[#1f1d1a] bg-[#f5f4f2]' : 'border-[#e7e5e1] hover:border-[#1f1d1a]'
                }`}
              >
                {size.label}
              </button>
            )
          })}
        </div>
        <GroupHeading>Availability & offers</GroupHeading>
        {filterOptions.toggles.map((toggle) => (
          <ToggleRow
            key={toggle.id}
            label={toggle.label}
            checked={filters[toggle.id]}
            onChange={() => set((current) => ({ [toggle.id]: !current[toggle.id] }))}
          />
        ))}
      </div>
    </div>
  )
}

export function SortSelect({ sort, onSort, className = '' }) {
  const current = sortOptions.find((option) => option.id === sort)
  return (
    <label
      className={`relative flex shrink-0 items-center gap-1.5 rounded-[10px] border border-[#e7e5e1] py-[11px] pr-3 pl-[14px] whitespace-nowrap focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand ${className}`}
    >
      <span className="text-[13px] leading-[1.45] text-muted">Sort</span>
      <span className="flex-1 text-[14px] leading-[1.4] font-medium text-ink">{current.label}</span>
      <Icon src={chevron14} />
      <select value={sort} onChange={(event) => onSort(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0">
        {sortOptions.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

// How many selections each button in the bar stands for.
const barButtons = [
  { id: 'category', label: 'Category', count: (f) => f.category.length },
  { id: 'price', label: 'Price', count: (f) => (isAnyPrice(f.price) ? 0 : 1) },
  { id: 'brand', label: 'Brand', count: (f) => f.brand.length },
  { id: 'hob', label: 'Hob type', count: (f) => f.hob.length + f.features.length },
  { id: 'rating', label: 'Customer rating', count: (f) => (f.rating === null ? 0 : 1) },
  { id: 'colour', label: 'Colour', count: (f) => f.colour.length },
  { id: 'size', label: 'Size', count: (f) => f.size.length },
  { id: 'availability', label: 'Availability', count: (f) => [f.inStock, f.sameDay, f.payOnDelivery].filter(Boolean).length },
  { id: 'discount', label: 'Discount', count: (f) => (f.onSale ? 1 : 0) },
]

// Desktop search, sort and filter panel. Any button in the bar opens the full set of filter groups.
function FilterPanel({ query, onQuery, sort, onSort, filters, onChange, products, resultCount }) {
  const [open, setOpen] = useState(null)
  const panelId = useId()
  const selected = activeChips(filters).length

  return (
    <div className="overflow-hidden rounded-[14px] border border-[#e7e5e1] bg-white">
      <div className="flex flex-col gap-[14px] px-5 pt-[18px] pb-4">
        <div className="flex gap-2.5">
          <label className="flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] bg-[#f5f5f5] py-[11px] pr-[14px] pl-4 focus-within:outline-2 focus-within:outline-brand">
            <Icon src={searchIcon} />
            <input
              type="search"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              placeholder={`Search ${products.length} products. Try “32cm wok”`}
              aria-label="Search these products"
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[1.45] text-ink outline-none placeholder:text-muted"
            />
          </label>
          <SortSelect sort={sort} onSort={onSort} />
        </div>

        <div className="flex flex-wrap gap-2">
          {barButtons.map((button) => {
            const active = open === button.id
            const count = button.count(filters)
            return (
              <button
                key={button.id}
                type="button"
                aria-expanded={active}
                aria-controls={panelId}
                onClick={() => setOpen(active ? null : button.id)}
                className={`flex items-center gap-1.5 rounded-[10px] border py-2 pr-3 pl-[14px] text-[13px] leading-[1.45] whitespace-nowrap transition-colors ${
                  active ? 'border-brand bg-brand text-white' : 'border-[#e7e5e1] text-ink hover:border-[#1f1d1a]'
                }`}
              >
                {button.label}
                {count > 0 && (
                  <span className={`min-w-[19px] rounded-full px-1.5 py-px text-center text-[12px] leading-[1.4] text-ink ${active ? 'bg-[#fff9e6]' : 'bg-[#efece8]'}`}>
                    {count}
                  </span>
                )}
                <Icon src={active ? chevronWhite12 : chevron12} className={active ? 'rotate-180' : ''} />
              </button>
            )
          })}
        </div>
      </div>

      {open && (
        <div id={panelId}>
          <FilterGroups
            filters={filters}
            onChange={onChange}
            products={products}
            className="flex items-start gap-6 border-y border-[#e7e5e1] px-5 pt-5 pb-[22px] xl:gap-10"
          />
          <div className="flex items-center gap-2.5 py-3 pr-4 pl-5">
            <p className="flex-1 text-[13px] leading-[1.45] text-[#5b5853]">
              {selected} {selected === 1 ? 'filter' : 'filters'} selected
            </p>
            <button
              type="button"
              onClick={() => onChange(() => emptyFilters)}
              className="rounded-[10px] border border-[#e7e5e1] bg-white px-5 py-[9px] text-[14px] leading-[1.4] font-medium text-ink hover:border-[#1f1d1a]"
            >
              Reset all
            </button>
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="rounded-[10px] bg-brand px-5 py-2.5 text-[14px] leading-none font-semibold text-white transition-colors hover:bg-[#5a2410]"
            >
              Show {resultCount} {resultCount === 1 ? 'result' : 'results'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default FilterPanel
