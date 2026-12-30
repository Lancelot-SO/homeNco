import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import dropIcon from '../../assets/icons/drop-18.svg'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import cardIcon from '../../assets/products/card-18.svg'
import dropLargeIcon from '../../assets/products/drop-28.svg'
import editIcon from '../../assets/products/edit-15.svg'
import shareIcon from '../../assets/products/share-16.svg'
import shareInkIcon from '../../assets/products/share-ink-16.svg'
import tagIcon from '../../assets/products/tag-18.svg'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import SearchInput from '../../components/SearchInput'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import ActionMenu from '../../components/products/ActionMenu'
import DeleteProductModal from '../../components/products/DeleteProductModal'
import ImportProductsModal from '../../components/products/ImportProductsModal'
import StatCard from '../../components/products/StatCard'
import Thumb from '../../components/products/Thumb'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { useIsDesktop } from '../../components/useIsDesktop'
import { downloadCsv } from '../../data/csv'
import { formatGhs } from '../../data/orders'
import { productSorts, productStatus, productStock, productsCsvRows, stockNote, storeCatalogue } from '../../data/products'
import { useCatalogue } from '../../data/productsStore'
import { stores } from '../../data/stores'
import { useAdmin } from '../../session/admin'
import MobileProducts from './MobileProducts'

const pageSize = 7

// Each product is in exactly one tab besides All: out-of-stock products are counted apart from the other active ones.
const tabs = [
  { id: 'all', label: 'All', matches: () => true },
  { id: 'active', label: 'Active', matches: (key) => key === 'active' || key === 'low' },
  { id: 'draft', label: 'Draft', matches: (key) => key === 'draft' },
  { id: 'out', label: 'Out of stock', matches: (key) => key === 'out' },
  { id: 'archived', label: 'Archived', matches: (key) => key === 'archived' },
]

const sorters = {
  best: (a, b) => b.sold - a.sold,
  name: (a, b) => a.name.localeCompare(b.name),
  'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price,
  'stock-low': (a, b) => productStock(a).available - productStock(b).available,
}

const withAll = (values) => [{ value: 'all', label: 'All' }, ...values.map((value) => ({ value, label: value }))]
const count = (number) => number.toLocaleString('en-GB')

function EmptyCatalogue({ store, onImport }) {
  const { noun, tip } = storeCatalogue[store.id]
  const tips = [
    { icon: cardIcon, title: 'Photos', text: 'Square, white background, at least 1200px' },
    { icon: tagIcon, title: 'Prices', text: 'Enter GHS. USD is shown automatically' },
    { icon: dropIcon, ...tip },
  ]
  return (
    <>
      <PageHeader
        title="Products"
        actions={
          <>
            <Button variant="secondary" icon={shareInkIcon} onClick={onImport}>
              Import
            </Button>
            <Button icon={plusIcon} to="/admin/products/new">
              Add product
            </Button>
          </>
        }
      >
        {store.name} · no products yet
      </PageHeader>
      <div className={`${card} flex flex-col items-center gap-[14px] px-6 py-16`}>
        <span className="flex size-16 items-center justify-center rounded-[16px] bg-[#f5f5f5]">
          <img src={dropLargeIcon} alt="" />
        </span>
        <h2 className="text-center text-[20px] font-semibold text-[#111]">Add your first {noun} product</h2>
        <p className="max-w-[460px] text-center text-[14px] text-[#4a4a4a]">Start with your best sellers. You can add shades and sizes as variants, then import the rest from a spreadsheet.</p>
        <div className="flex flex-wrap justify-center gap-2.5">
          <Button icon={plusIcon} to="/admin/products/new">
            Add product
          </Button>
          <Button variant="secondary" icon={shareInkIcon} onClick={onImport}>
            Import from Excel
          </Button>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {tips.map((entry) => (
          <div key={entry.title} className={`${card} flex items-start gap-3 p-[18px]`}>
            <img src={entry.icon} alt="" className="shrink-0" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-[14px] font-semibold text-[#111]">{entry.title}</p>
              <p className="text-[12px] text-[#6b6b6b]">{entry.text}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function Products() {
  const { store, switchStore } = useAdmin()
  const desktop = useIsDesktop()
  const { products, addProduct, addProducts, updateProduct, removeProduct } = useCatalogue()
  const location = useLocation()
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [brand, setBrand] = useState('all')
  const [sort, setSort] = useState('best')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState([])
  // Saving or deleting on the product page comes back here with what happened.
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [importing, setImporting] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const inStore = products.filter((product) => product.storeId === store.id)
  const statusOf = new Map(inStore.map((product) => [product.id, productStatus(product)]))
  const key = (product) => statusOf.get(product.id).key

  const importModal = importing && (
    <ImportProductsModal
      store={store}
      products={inStore}
      onClose={() => setImporting(false)}
      onImport={({ added, updated }) => {
        updated.forEach((entry) => updateProduct(entry.id, entry.patch))
        addProducts(added)
      }}
    />
  )

  if (inStore.length === 0)
    return (
      <>
        <EmptyCatalogue store={store} onImport={() => setImporting(true)} />
        {importModal}
      </>
    )

  if (!desktop) return <MobileProducts store={store} products={inStore} statusOf={statusOf} notice={notice} />

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // Everything but the tab, so each tab's count reflects the other filters.
  const filtered = inStore.filter(
    (product) => (category === 'all' || product.category === category) && (brand === 'all' || product.brand === brand) && words.every((word) => `${product.name} ${product.sku} ${product.brand}`.toLowerCase().includes(word)),
  )
  const shown = filtered.filter((product) => tabs.find((entry) => entry.id === tab).matches(key(product))).sort(sorters[sort])
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const allSelected = rows.length > 0 && rows.every((product) => selected.includes(product.id))
  const chosen = inStore.filter((product) => selected.includes(product.id))

  // Changing what is listed goes back to the first page and drops the selection.
  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
    setSelected([])
  }
  const changeStore = (id) => {
    switchStore(id)
    setCategory('all')
    setBrand('all')
    setTab('all')
    setPage(1)
    setSelected([])
  }
  const toggle = (id, on) => setSelected((current) => (on ? [...current, id] : current.filter((entry) => entry !== id)))
  const toggleAll = (on) => setSelected((current) => (on ? [...new Set([...current, ...rows.map((product) => product.id)])] : current.filter((id) => !rows.some((product) => product.id === id))))

  const setStatus = (list, status, done) => {
    list.forEach((product) => updateProduct(product.id, { status }))
    setSelected([])
    setNotice(`${list.length === 1 ? list[0].name : `${list.length} products`} ${done}.`)
  }
  const duplicate = (product) => {
    const taken = new Set(products.map((entry) => entry.id))
    let id = `${product.id}-copy`
    for (let number = 2; taken.has(id); number += 1) id = `${product.id}-copy-${number}`
    addProduct({ ...product, id, name: `${product.name} (copy)`, sku: `${product.sku}-COPY`, status: 'draft', sold: 0, reviews: 0, openOrders: 0, variants: product.variants.map((variant) => ({ ...variant, id: `${id}-${variant.values.join('-').toLowerCase() || 'one'}`, reserved: 0, sold30: 0 })) })
    setNotice(`${product.name} duplicated as a draft.`)
  }

  const categories = [...new Set(inStore.map((product) => product.category))].sort()
  const brands = [...new Set(inStore.map((product) => product.brand).filter(Boolean))].sort()
  const tally = (matches) => inStore.filter((product) => matches(key(product))).length

  return (
    <>
      <PageHeader
        title="Products"
        actions={
          <>
            <Button variant="secondary" to="/admin/products/collections">
              Collections
            </Button>
            <Button variant="secondary" to="/admin/products/categories">
              Categories
            </Button>
            <Button variant="outline" icon={shareIcon} onClick={() => setImporting(true)}>
              Import CSV
            </Button>
            <Button icon={plusIcon} to="/admin/products/new">
              Add product
            </Button>
          </>
        }
      >
        Everything you sell on {store.name}, in one list.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active products" value={count(tally((status) => status === 'active' || status === 'low'))} note="Live on the store" />
        <StatCard label="Drafts" value={count(tally((status) => status === 'draft'))} note="Not visible to shoppers" tone="muted" />
        <StatCard label="Out of stock" value={count(tally((status) => status === 'out'))} note="Hidden from search" tone="danger" to="/admin/inventory?tab=out" />
        <StatCard label="Bestsellers" value={count(inStore.filter((product) => product.labels.includes('Bestseller')).length)} note="Tagged on product cards" />
      </div>
      <Tabs label="Product status" active={tab} onChange={refine(setTab)} tabs={tabs.map((entry) => ({ id: entry.id, label: entry.label, count: count(filtered.filter((product) => entry.matches(key(product))).length) }))} />
      <div className="flex flex-wrap items-center gap-2.5">
        <SearchInput value={query} onChange={refine(setQuery)} label="Search products" placeholder="Search by name, SKU or brand" className="w-[320px]" />
        <FilterSelect label="Category" value={category} options={withAll(categories)} onChange={refine(setCategory)} />
        <FilterSelect label="Brand" value={brand} options={withAll(brands)} onChange={refine(setBrand)} />
        <FilterSelect label="Store" value={store.id} options={stores.map((entry) => ({ value: entry.id, label: entry.name }))} onChange={changeStore} />
        <div className="min-w-0 flex-1" />
        <FilterSelect label="Sort" value={sort} options={productSorts} onChange={refine(setSort)} />
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {chosen.length > 0 && (
        <div className="-my-1 flex flex-wrap items-center gap-2">
          <p className="mr-1 text-[13px] font-semibold text-[#1f1d1a]">{chosen.length} selected</p>
          <Button variant="outline" size="xs" onClick={() => setStatus(chosen, 'active', 'set to active')}>
            Set as active
          </Button>
          <Button variant="outline" size="xs" onClick={() => setStatus(chosen, 'draft', 'moved to drafts')}>
            Move to drafts
          </Button>
          <Button variant="outline" size="xs" onClick={() => setStatus(chosen, 'archived', 'archived')}>
            Archive
          </Button>
          <Button variant="outline" size="xs" onClick={() => downloadCsv('products.csv', productsCsvRows(chosen))}>
            Export CSV
          </Button>
        </div>
      )}
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[1080px]`}>
            <colgroup>
              <col className="w-[52px]" />
              <col />
              <col className="w-[144px]" />
              <col className="w-[98px]" />
              <col className="w-[134px]" />
              <col className="w-[64px]" />
              <col className="w-[134px]" />
              <col className="w-[114px]" />
              <col className="w-[90px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className="py-3 pr-[14px] pl-5 text-left">
                  <Checkbox checked={allSelected} onChange={toggleAll} aria-label="Select all products on this page" className="align-middle" />
                </th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Product</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Category</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Price</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Stock</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Sold</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Label</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Status</th>
                <th scope="col" className="pr-5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((product, index) => {
                const status = statusOf.get(product.id)
                const variants = product.variants.length
                return (
                  <tr key={product.id} className={table.row}>
                    <td className="py-[14px] pr-[14px] pl-5">
                      <Checkbox checked={selected.includes(product.id)} onChange={(on) => toggle(product.id, on)} aria-label={`Select ${product.name}`} className="align-middle" />
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <div className="flex items-center gap-3">
                        <Thumb src={product.photos[0]} />
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <Link to={`/admin/products/${product.id}`} className={`${table.title} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                            {product.name}
                          </Link>
                          <span className={table.sub}>
                            SKU {product.sku}
                            {variants > 1 && !product.sizes && ` · ${variants} variants`}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className={`${table.cell} truncate pr-[14px]`}>{product.category}</td>
                    <td className="py-[14px] pr-[14px] text-right whitespace-nowrap">
                      <div className="flex flex-col items-end gap-0.5">
                        <span className="text-[14px] font-semibold text-[#1f1d1a]">{formatGhs(product.price)}</span>
                        {product.wasPrice > product.price && <s className="text-[12px] text-[#7a7772]">{formatGhs(product.wasPrice)}</s>}
                      </div>
                    </td>
                    <td className="py-[14px] pr-[14px]">
                      <div className="flex flex-col gap-0.5">
                        <span className={table.strong}>{count(productStock(product).available)} in stock</span>
                        <span className={table.sub}>{stockNote(product)}</span>
                      </div>
                    </td>
                    <td className={`${table.cell} pr-[14px] text-right`}>{product.sold ? count(product.sold) : '—'}</td>
                    <td className="py-[14px] pr-[14px]">{product.labels.length ? <StatusPill tone="highlight">{product.labels[0]}</StatusPill> : <span className="text-[14px] text-[#7a7772]">—</span>}</td>
                    <td className="py-[14px] pr-[14px]">
                      <StatusPill tone={status.tone}>{status.label}</StatusPill>
                    </td>
                    <td className="py-[14px] pr-5">
                      <div className="flex gap-1.5">
                        <Link to={`/admin/products/${product.id}`} aria-label={`Edit ${product.name}`} className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-[10px] border border-[#e7e5e1] bg-white transition-colors hover:bg-[#f6f5f3] ${focusRing}`}>
                          <img src={editIcon} alt="" />
                        </Link>
                        <ActionMenu
                          label={`More actions for ${product.name}`}
                          up={index > 2 && index >= rows.length - 3}
                          items={[
                            { label: 'Stock history', to: `/admin/inventory/history/${product.variants[0].id}` },
                            { label: 'Duplicate', onClick: () => duplicate(product) },
                            product.status === 'archived' ? { label: 'Move to drafts', onClick: () => setStatus([product], 'draft', 'moved to drafts') } : { label: 'Archive', onClick: () => setStatus([product], 'archived', 'archived') },
                            { label: 'Delete', danger: true, onClick: () => setDeleting(product.id) },
                          ]}
                        />
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No products match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
          {shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${count(shown.length)} products` : 'No products to show'}
        </Pagination>
      </div>
      {importModal}
      {deleting && products.some((product) => product.id === deleting) && (
        <DeleteProductModal
          product={products.find((product) => product.id === deleting)}
          onClose={() => setDeleting(null)}
          onArchive={() => {
            setStatus([products.find((product) => product.id === deleting)], 'archived', 'archived')
            setDeleting(null)
          }}
          onDelete={() => {
            const { name } = products.find((product) => product.id === deleting)
            removeProduct(deleting)
            setDeleting(null)
            setSelected((current) => current.filter((id) => id !== deleting))
            setNotice(`${name} deleted.`)
          }}
        />
      )}
    </>
  )
}

export default Products
