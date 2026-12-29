import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import CompareAddProduct from '../components/CompareAddProduct'
import CompareProduct from '../components/CompareProduct'
import MobilePageBar from '../components/MobilePageBar'
import { compareCatalogue, defaultCompareSlugs, getCompareProduct, getSpecs, maxCompareItems, specRows } from '../data/compare'
import { useCart } from '../../../shared/context/cart'

// Mobile: equal product columns. Desktop: a 280px label column, then the product columns.
const rowGrid =
  'grid grid-cols-[repeat(var(--m-cols),minmax(0,1fr))] gap-x-3 lg:grid-cols-[280px_repeat(var(--d-cols),minmax(0,1fr))] lg:gap-x-0'

const formatCount = (count) => new Intl.NumberFormat('en-US').format(count)

function SpecRow({ label, striped, values, spare }) {
  return (
    <div role="row" className={`${rowGrid} gap-y-[6px] border-t border-line py-[14px] lg:border-t-0 lg:py-0 ${striped ? 'lg:bg-[#f5f5f5]' : 'lg:bg-white'}`}>
      <div role="rowheader" className="col-span-full text-[11px] leading-[normal] font-semibold text-[#6b6b6b] lg:col-span-1 lg:px-6 lg:py-4 lg:text-[14px] lg:leading-[1.5] lg:text-[#111]">
        {label}
      </div>
      {values.map(({ slug, value }) => (
        <div key={slug} role="cell" className="min-w-0 text-[14px] leading-[normal] font-medium text-[#111] lg:px-6 lg:py-4 lg:leading-[1.5] lg:font-normal lg:text-[#4a4a4a]">
          {value}
        </div>
      ))}
      {spare && <div role="cell" className="hidden lg:block" />}
    </div>
  )
}

// 2.8 Compare. The compared products live in the `?items=slug,slug` query parameter.
function Compare() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { addItem } = useCart()
  const [addedSlug, setAddedSlug] = useState(null)

  useEffect(() => {
    if (!addedSlug) return undefined
    const timer = setTimeout(() => setAddedSlug(null), 2000)
    return () => clearTimeout(timer)
  }, [addedSlug])

  const param = searchParams.get('items')
  const slugs = param === null ? defaultCompareSlugs : param.split(',')
  const items = [...new Set(slugs)].map(getCompareProduct).filter(Boolean).slice(0, maxCompareItems)

  const setItems = (next) => setSearchParams({ items: next.join(',') }, { replace: true, preventScrollReset: true })
  const itemSlugs = items.map((item) => item.slug)
  const remove = (slug) => setItems(itemSlugs.filter((item) => item !== slug))
  const add = (slug) => setItems([...itemSlugs, slug])

  const available = compareCatalogue.filter((product) => !itemSlugs.includes(product.slug))
  const canAdd = items.length < maxCompareItems && available.length > 0
  const countLabel = `${items.length} ${items.length === 1 ? 'product' : 'products'}`
  const title = `Compare (${items.length})`

  const rows = [
    {
      key: 'rating',
      label: 'Rating',
      values: items.map((item) => ({
        slug: item.slug,
        value: (
          <>
            <span aria-hidden="true" className="hidden lg:inline">★ </span>
            {item.rating} ({formatCount(item.reviews)})
          </>
        ),
      })),
    },
    ...specRows.map((row) => ({ ...row, values: items.map((item) => ({ slug: item.slug, value: getSpecs(item.slug)[row.key] })) })),
  ]

  return (
    <>
      <MobilePageBar title={title} />
      <section className="mx-auto flex max-w-[1728px] flex-col px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
            <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
              <Link to="/shop" className="hover:text-[#111] hover:underline">
                {items[0]?.category ?? 'Shop'}
              </Link>
              {' / '}
              <span aria-current="page">Compare</span>
            </nav>
            <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">{title}</h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={() => setItems([])}
              className="rounded-[4px] text-[14px] leading-[1.5] font-semibold text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-[14px] border border-line px-4 py-12 text-center lg:py-20">
            <h2 className="text-[20px] leading-[1.3] font-semibold text-[#111] lg:text-[24px]">Nothing to compare yet</h2>
            <p className="max-w-[420px] text-[14px] leading-[1.5] text-[#4a4a4a]">
              Pick up to {maxCompareItems} products to see their specs side by side.
            </p>
            <CompareAddProduct options={available} onAdd={add} label="Add a product to compare" className="w-full max-w-[320px] text-left" />
            <Link to="/shop" className="text-[14px] leading-[1.5] font-semibold text-[#111] underline hover:text-brand">
              Browse the shop
            </Link>
          </div>
        ) : (
          <>
            {/* Three products scroll sideways on a phone; the desktop table always fits. */}
            <div className="overflow-x-auto lg:overflow-hidden lg:rounded-[14px] lg:border lg:border-line">
              <div
                role="table"
                aria-label="Product comparison"
                style={{ '--m-cols': items.length, '--d-cols': items.length + (canAdd ? 1 : 0) }}
                className="min-w-[calc(var(--m-cols)*160px+(var(--m-cols)-1)*12px)] lg:min-w-0"
              >
                <div role="row" className={`${rowGrid} pb-4 lg:pb-0`}>
                  <div role="columnheader" className="hidden flex-col gap-3 p-6 lg:flex">
                    <p className="text-[15px] leading-[1.5] font-semibold text-[#111]">{countLabel}</p>
                    <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">Specs shown are placeholders for the client to confirm</p>
                  </div>
                  {items.map((item) => (
                    <CompareProduct
                      key={item.slug}
                      product={item}
                      added={addedSlug === item.slug}
                      onAddToBasket={() => {
                        addItem(item)
                        setAddedSlug(item.slug)
                      }}
                      onRemove={() => remove(item.slug)}
                    />
                  ))}
                  {canAdd && (
                    <div role="columnheader" className="hidden min-w-0 flex-col gap-[10px] border-l border-line p-6 lg:flex">
                      <div className="flex h-[240px] items-center justify-center rounded-[14px] border border-dashed border-[#cfcfcf] px-4 text-center text-[14px] leading-[1.5] text-[#6b6b6b]">
                        Compare up to {maxCompareItems} products
                      </div>
                      <CompareAddProduct options={available} onAdd={add} />
                    </div>
                  )}
                </div>
                {rows.map((row, index) => (
                  <SpecRow key={row.key} label={row.label} values={row.values} striped={index % 2 === 0} spare={canAdd} />
                ))}
              </div>
            </div>
            {canAdd && (
              <CompareAddProduct options={available} onAdd={add} label="Add a product to compare" className="border-t border-line pt-4 lg:hidden" />
            )}
          </>
        )}
        <p aria-live="polite" className="sr-only">
          {addedSlug ? `${getCompareProduct(addedSlug)?.name} added to basket` : ''}
        </p>
      </section>
    </>
  )
}

export default Compare
