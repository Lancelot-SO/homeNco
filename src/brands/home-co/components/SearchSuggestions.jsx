import { Link } from 'react-router'
import arrowRight from '../assets/icons/suggest-arrow-right-17.svg'
import searchIcon from '../assets/icons/suggest-search-16.svg'
import Icon from '../../../shared/components/Icon'
import { formatPrice } from '../data/home'
import { relatedChips, searchProducts, splitMatch, suggestPhrases } from '../data/search'

const searchUrl = (term) => `/search?q=${encodeURIComponent(term)}`
const label = 'text-[12px] leading-[normal] font-semibold text-[#6b6b6b]'

// Dropdown under the desktop search field: query suggestions, top products and related chips.
function SearchSuggestions({ id, query }) {
  const term = query.trim()
  const phrases = suggestPhrases(term)
  const products = searchProducts(term)
  const chips = relatedChips(products)

  return (
    <div id={id} className="absolute top-[calc(100%+8px)] right-0 flex w-[560px] max-w-[calc(100vw-80px)] flex-col gap-4 rounded-[14px] bg-white p-5 shadow-[0_12px_32px_0_#0000001f]">
      {phrases.length > 0 && (
        <ul aria-label="Suggestions" className="flex flex-col">
          {phrases.map((phrase) => {
            const [before, match, after] = splitMatch(phrase, term)
            return (
              <li key={phrase}>
                <Link to={searchUrl(phrase)} className="flex items-center gap-2.5 rounded-lg p-2 text-[15px] leading-[normal] whitespace-nowrap text-[#4a4a4a] hover:bg-[#f5f5f5]">
                  <Icon src={searchIcon} />
                  <span className="whitespace-pre">
                    {before}
                    <b className="font-semibold text-[#111]">{match}</b>
                    {after}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}

      {products.length > 0 && (
        <>
          <p className={label}>Products</p>
          <ul className="flex flex-col gap-2.5">
            {products.slice(0, 3).map((product) => (
              <li key={product.slug}>
                <Link to={`/products/${product.slug}`} className="group flex items-center gap-3 leading-[normal]">
                  <img src={product.image} alt="" className="size-12 shrink-0 rounded-lg bg-[#f5f5f5] object-cover" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[14px] font-medium text-[#111] group-hover:text-brand">{product.fullName ?? product.name}</span>
                    <span className="text-[12px] text-[#6b6b6b]">{product.category} · HOME &amp; CO.</span>
                  </span>
                  <span className="text-[14px] font-semibold whitespace-nowrap text-[#111]">{formatPrice(product.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {chips.length > 0 && (
        <>
          <p className={label}>Categories &amp; brands</p>
          <ul className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.label} className="flex">
                <Link to={searchUrl(chip.query)} className="rounded-[10px] border border-line px-3 py-2 text-[13px] leading-[normal] font-medium whitespace-nowrap text-[#111] hover:border-brand">
                  {chip.label}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Link to={searchUrl(term)} className="flex items-start justify-between gap-3 rounded-[10px] bg-[#f5f5f5] px-[14px] py-3 text-[14px] leading-[normal] font-semibold text-[#111] hover:bg-line">
        <span className="truncate">
          {products.length > 0 ? `See all ${products.length} results for “${term}”` : `Search for “${term}”`}
        </span>
        <Icon src={arrowRight} />
      </Link>
    </div>
  )
}

export default SearchSuggestions
