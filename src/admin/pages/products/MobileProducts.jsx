import { useState } from 'react'
import { Link } from 'react-router'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import chevronRight from '../../assets/products/chevron-right-18.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import Thumb from '../../components/products/Thumb'
import { focusRing } from '../../components/styles'
import { formatGhs } from '../../data/orders'
import { productStock } from '../../data/products'

const pageSize = 10
// The phone sorts products by what needs attention; "Hidden" is everything shoppers cannot see.
const chips = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'low', label: 'Low stock', counted: true, matches: (key) => key === 'low' },
  { id: 'out', label: 'Out of stock', counted: true, matches: (key) => key === 'out' },
  { id: 'hidden', label: 'Hidden', matches: (key) => key === 'draft' || key === 'archived' },
]
const chip = `shrink-0 rounded-[10px] border px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap ${focusRing}`

const stockPill = (product, key) => {
  const left = productStock(product).available
  if (left === 0) return { tone: 'danger', label: '0 · sold out' }
  return key === 'low' ? { tone: 'warning', label: `${left} left` } : { tone: 'success', label: `${left.toLocaleString('en-GB')} in stock` }
}

// The Products list on a phone: stock chips over one card per product, best sellers first.
// `statusOf` maps a product id to its status (see productStatus).
function MobileProducts({ store, products, statusOf, notice }) {
  const [chipId, setChipId] = useState('all')
  const [visible, setVisible] = useState(pageSize)
  const key = (product) => statusOf.get(product.id).key
  const shown = products.filter((product) => chips.find((entry) => entry.id === chipId).matches(key(product))).sort((a, b) => b.sold - a.sold)

  return (
    <>
      <PageHeader title="Products" mobileSubtitle={`${store.name} · ${products.length.toLocaleString('en-GB')}`} />
      <div role="group" aria-label="Show products" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
        {chips.map((entry) => {
          const current = entry.id === chipId
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={current}
              onClick={() => {
                setChipId(entry.id)
                setVisible(pageSize)
              }}
              className={`${chip} ${current ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111]'}`}
            >
              {entry.counted ? `${entry.label} ${products.filter((product) => entry.matches(key(product))).length}` : entry.label}
            </button>
          )
        })}
      </div>
      <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <ul className="flex flex-col gap-3">
        {shown.slice(0, visible).map((product) => {
          const pill = stockPill(product, key(product))
          return (
            <li key={product.id} className="relative flex items-center gap-3 rounded-[16px] border border-line bg-white p-3">
              <Thumb src={product.photos[0]} className="size-14 rounded-[10px]" />
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                <Link to={`/admin/products/${product.id}`} className={`max-w-full truncate rounded-[4px] text-[14px] font-semibold text-[#111] after:absolute after:inset-0 ${focusRing}`}>
                  {product.name}
                </Link>
                <span className="text-[13px] font-medium text-[#4a4a4a]">{formatGhs(product.price)}</span>
                <StatusPill tone={pill.tone} className="rounded-[10px]">
                  {pill.label}
                </StatusPill>
              </div>
              <img src={chevronRight} alt="" className="shrink-0" />
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p className="rounded-[16px] border border-line bg-white p-[14px] text-center text-[14px] text-[#6b6b6b]">No products here right now.</p>}
      {shown.length > visible && (
        <Button variant="secondary" size={null} onClick={() => setVisible(visible + pageSize)} className="px-4 py-[13px] text-[14px]">
          Show more products
        </Button>
      )}
      <Button size={null} icon={plusIcon} to="/admin/products/new" className="px-4 py-[13px] text-[14px]">
        Add product
      </Button>
    </>
  )
}

export default MobileProducts
