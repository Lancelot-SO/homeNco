// Filter state and matching for the product listing pages (New arrivals, Collection).
import { filterOptions, priceBounds } from '../data/listings'

const anyPrice = [priceBounds.min, priceBounds.max]
const listGroups = ['category', 'brand', 'hob', 'features', 'colour', 'size']
// The product field each multi-select group is matched against.
const productField = { category: 'type' }

export const emptyFilters = {
  category: [],
  brand: [],
  hob: [],
  features: [],
  colour: [],
  size: [],
  price: anyPrice,
  rating: null,
  inStock: false,
  sameDay: false,
  onSale: false,
  payOnDelivery: false,
}

export const isAnyPrice = (price) => price[0] === anyPrice[0] && price[1] === anyPrice[1]

export const toggleIn = (list, id) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id])

const toggleMatches = {
  inStock: (item) => item.inStock,
  sameDay: (item) => item.sameDay,
  onSale: (item) => Boolean(item.oldPrice),
  payOnDelivery: (item) => item.payOnDelivery,
}

// Options within a group widen the results; groups narrow each other.
export function matchesFilters(item, filters) {
  for (const group of listGroups) {
    const selected = filters[group]
    if (selected.length === 0) continue
    const values = [].concat(item[productField[group] ?? group] ?? [])
    if (!values.some((value) => selected.includes(value))) return false
  }
  if (item.price < filters.price[0] || item.price > filters.price[1]) return false
  if (filters.rating !== null && item.rating < filterOptions.rating.find((option) => option.id === filters.rating).min) return false
  return filterOptions.toggles.every((toggle) => !filters[toggle.id] || toggleMatches[toggle.id](item))
}

export function matchesQuery(item, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const text = `${item.name} ${item.category}`.toLowerCase()
  return words.every((word) => text.includes(word))
}

const priceLabel = (price) => {
  const preset = filterOptions.pricePresets.find((option) => option.range[0] === price[0] && option.range[1] === price[1])
  const format = (amount) => new Intl.NumberFormat('en-US').format(amount)
  return preset ? preset.label : `GHS ${format(price[0])} – ${format(price[1])}`
}

// One removable chip per active filter: { key, label, clear(filters) => filters }.
export function activeChips(filters) {
  const chips = []
  for (const group of listGroups) {
    for (const id of filters[group]) {
      const option = filterOptions[group].find((item) => item.id === id)
      chips.push({ key: `${group}:${id}`, label: option?.label ?? id, clear: (current) => ({ ...current, [group]: current[group].filter((item) => item !== id) }) })
    }
  }
  if (!isAnyPrice(filters.price)) {
    chips.push({ key: 'price', label: priceLabel(filters.price), clear: (current) => ({ ...current, price: anyPrice }) })
  }
  if (filters.rating !== null) {
    const option = filterOptions.rating.find((item) => item.id === filters.rating)
    chips.push({ key: 'rating', label: option.chip, clear: (current) => ({ ...current, rating: null }) })
  }
  for (const toggle of filterOptions.toggles) {
    if (filters[toggle.id]) chips.push({ key: toggle.id, label: toggle.chip, clear: (current) => ({ ...current, [toggle.id]: false }) })
  }
  return chips
}
