import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import infoIcon from '../../assets/inventory/info-16.svg'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import SearchInput from '../../components/SearchInput'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import AdjustStockModal from '../../components/inventory/AdjustStockModal'
import StatCard from '../../components/products/StatCard'
import Thumb from '../../components/products/Thumb'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { downloadCsv } from '../../data/csv'
import { inventorySorts, stockCsvRows } from '../../data/inventory'
import { formatGhs } from '../../data/orders'
import { available, stockRows, stockState } from '../../data/products'
import { useCatalogue } from '../../data/productsStore'
import { useAdmin } from '../../session/admin'

const pageSize = 7

const tabs = [
  { id: 'all', label: 'All products', matches: () => true },
  { id: 'low', label: 'Low stock', matches: (row) => row.state === 'low' },
  { id: 'out', label: 'Out of stock', matches: (row) => row.state === 'out' },
  { id: 'incoming', label: 'Incoming', matches: (row) => Boolean(row.variant.incoming) },
]

const sorters = {
  low: (a, b) => available(a.variant) - available(b.variant),
  high: (a, b) => available(b.variant) - available(a.variant),
  name: (a, b) => a.name.localeCompare(b.name),
}

const levelColours = { out: 'bg-[#a80000]', low: 'bg-[#f79009]', ok: 'bg-[#039855]' }
const count = (number) => number.toLocaleString('en-GB')
const products = (number) => `${count(number)} product${number === 1 ? '' : 's'}`

// Stock on its way matters most for items that are otherwise fine; items running out keep their warning.
const statusPill = (row) => {
  if (row.state === 'out') return { label: 'Out of stock', tone: 'danger' }
  if (row.state === 'low') return { label: 'Low stock', tone: 'warning' }
  if (row.variant.incoming) return { label: `${row.variant.incoming.qty} arriving ${row.variant.incoming.date}`, tone: 'info' }
  return { label: 'In stock', tone: 'success' }
}

function Inventory() {
  const { store, user } = useAdmin()
  const catalogue = useCatalogue()
  const [params, setParams] = useSearchParams()
  const tab = tabs.some((entry) => entry.id === params.get('tab')) ? params.get('tab') : 'all'
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('low')
  const [page, setPage] = useState(1)
  // null, { variantId } for one row, or {} for "Record new stock" (the dialog then asks which product).
  const [adjusting, setAdjusting] = useState(null)
  const [notice, setNotice] = useState('')

  const inStore = catalogue.products.filter((product) => product.storeId === store.id)
  const all = stockRows(inStore).map((row) => ({ ...row, state: stockState(row.product, row.variant) }))
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // Everything but the tab, so each tab's count reflects the other filters.
  const filtered = all.filter((row) => (category === 'all' || row.product.category === category) && words.every((word) => `${row.name} ${row.sku}`.toLowerCase().includes(word)))
  const shown = filtered.filter(tabs.find((entry) => entry.id === tab).matches).sort(sorters[sort])
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
  }
  const changeTab = (id) => {
    setParams(id === 'all' ? {} : { tab: id }, { replace: true })
    setPage(1)
  }
  const categories = [...new Set(inStore.map((product) => product.category))].sort()
  const tally = (state) => all.filter((row) => row.state === state).length

  return (
    <>
      <PageHeader
        title="Inventory"
        actions={
          <>
            <Button variant="secondary" to="/admin/inventory/purchase-orders">
              Purchase orders
            </Button>
            <Button variant="secondary" to="/admin/inventory/history">
              Stock history
            </Button>
            <Button variant="outline" icon={downloadIcon} onClick={() => downloadCsv('stock-list.csv', stockCsvRows(shown))}>
              Download stock list
            </Button>
            <Button icon={plusIcon} disabled={all.length === 0} onClick={() => setAdjusting({})}>
              Record new stock
            </Button>
          </>
        }
      >
        Watch stock levels and restock before items run out.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Units in stock" value={count(all.reduce((total, row) => total + row.variant.onHand, 0))} note={`Across ${products(inStore.length)}`} />
        <StatCard label="Low stock" value={products(tally('low'))} note="At or below alert level" tone="muted" />
        <StatCard label="Out of stock" value={products(tally('out'))} note="Hidden from search" tone="danger" />
        <StatCard label="Stock value" value={formatGhs(all.reduce((total, row) => total + row.variant.onHand * row.product.cost, 0))} note="At cost price" />
      </div>
      <Tabs label="Stock level" active={tab} onChange={changeTab} tabs={tabs.map((entry) => ({ id: entry.id, label: entry.label, count: count(filtered.filter(entry.matches).length) }))} />
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput value={query} onChange={refine(setQuery)} label="Search inventory" placeholder="Search by product or SKU" className="w-[320px]" />
        <FilterSelect label="Category" value={category} options={[{ value: 'all', label: 'All' }, ...categories.map((name) => ({ value: name, label: name }))]} onChange={refine(setCategory)} />
        <div className="min-w-0 flex-1" />
        <FilterSelect label="Sort" value={sort} options={inventorySorts} onChange={refine(setSort)} />
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[980px]`}>
            <colgroup>
              <col />
              <col className="w-[86px]" />
              <col className="w-[92px]" />
              <col className="w-[96px]" />
              <col className="w-[156px]" />
              <col className="w-[166px]" />
              <col className="w-[110px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className={`${table.headCell} pr-4 pl-5`}>Product</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>On hand</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>In orders</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>Available</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Stock level</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Status</th>
                <th scope="col" className="pr-5">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const left = available(row.variant)
                const pill = statusPill(row)
                const restock = row.state !== 'ok'
                return (
                  <tr key={row.id} className={table.row}>
                    <td className="py-[14px] pr-4 pl-5">
                      <div className="flex items-center gap-3">
                        <Thumb src={row.product.photos[0]} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <Link to={`/admin/inventory/history/${row.id}`} className={`${table.title} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                            {row.name}
                          </Link>
                          <span className={table.sub}>{row.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td className={`${table.cell} pr-4 text-right`}>{count(row.variant.onHand)}</td>
                    <td className={`${table.cell} pr-4 text-right`}>{count(row.variant.reserved)}</td>
                    <td className={`${table.cell} pr-4 text-right`}>{count(left)}</td>
                    <td className="py-[14px] pr-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="h-1.5 w-[130px] overflow-hidden rounded-full bg-[#efeeeb]">
                          {/* An empty shelf still shows a sliver, so the bar reads as "nothing left" rather than missing. */}
                          <div className={`h-full rounded-full ${levelColours[row.state]}`} style={{ width: `${Math.max(3, Math.min(100, (left / row.variant.target) * 100))}%` }} />
                        </div>
                        <span className={table.sub}>
                          {count(left)} of {count(row.variant.target)} target
                        </span>
                      </div>
                    </td>
                    <td className="py-[14px] pr-4">
                      <StatusPill tone={pill.tone}>{pill.label}</StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">
                      <div className="relative z-10 inline-flex">
                        <Button variant={restock ? 'primary' : 'outline'} size="xs" onClick={() => setAdjusting({ variantId: row.id })} aria-label={`${restock ? 'Restock' : 'Adjust'} ${row.name}`}>
                          {restock ? 'Restock' : 'Adjust'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    {all.length === 0 ? `${store.name} has no products to count yet.` : 'No products match these filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {pageCount > 1 && (
          <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
            Showing {(currentPage - 1) * pageSize + 1}–{(currentPage - 1) * pageSize + rows.length} of {count(shown.length)} items
          </Pagination>
        )}
        <div className="flex items-center gap-2.5 bg-[#fff9e6] px-5 py-[14px]">
          <img src={infoIcon} alt="" className="shrink-0" />
          <p className="min-w-0 flex-1 text-[13px] text-[#5b5853]">“In orders” are units in paid orders that haven’t left the warehouse yet. They can’t be sold again.</p>
        </div>
      </div>
      {adjusting && (
        <AdjustStockModal
          rows={all}
          variantId={adjusting.variantId}
          onClose={() => setAdjusting(null)}
          onSave={(variantId, onHand, details) => {
            catalogue.setStock(variantId, onHand, { ...details, by: user.name })
            setNotice(`${all.find((row) => row.id === variantId).name} now has ${onHand} on hand.`)
            setAdjusting(null)
          }}
        />
      )}
    </>
  )
}

export default Inventory
