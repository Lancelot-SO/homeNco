import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import AdjustStockModal from '../../components/inventory/AdjustStockModal'
import Breadcrumb from '../../components/products/Breadcrumb'
import { card, textLink } from '../../components/styles'
import { table } from '../../components/table'
import { useIsDesktop } from '../../components/useIsDesktop'
import { stockOutlook } from '../../data/inventory'
import { available, stockRows, variantName } from '../../data/products'
import { useCatalogue } from '../../data/productsStore'
import { useAdmin } from '../../session/admin'

// Where a reference leads, when it names something with its own screen.
const referenceLink = (reference) => (/^HC-\d+$/.test(reference) ? `/admin/orders/${reference}` : /^PO-\d+/.test(reference) ? '/admin/inventory/purchase-orders' : null)

function Tile({ label, value, note, noteTone = 'text-[#6b6b6b]' }) {
  return (
    <div className={`${card} flex min-w-0 flex-col gap-1.5 p-5`}>
      <p className="text-[13px] font-medium text-[#4a4a4a]">{label}</p>
      <p className="text-[26px] font-semibold text-[#111]">{value}</p>
      {note && <p className={`text-[12px] font-medium ${noteTone}`}>{note}</p>}
    </div>
  )
}

function StockHistory() {
  const { variantId } = useParams()
  const { store, user } = useAdmin()
  const { products, movements, setStock } = useCatalogue()
  const navigate = useNavigate()
  const desktop = useIsDesktop()
  const [adjusting, setAdjusting] = useState(false)
  const [notice, setNotice] = useState('')

  const rows = stockRows(products.filter((product) => product.storeId === store.id))
  // Opened from the Inventory header there is no item yet, so start with the store's first one.
  const row = variantId ? stockRows(products).find((entry) => entry.id === variantId) : rows[0]

  if (!row)
    return (
      <>
        <PageHeader title="Stock history">{variantId ? 'This item is no longer in the catalogue.' : `${store.name} has no products to count yet.`}</PageHeader>
        <Link to="/admin/inventory" className={`${textLink} self-start text-[14px]`}>
          Back to inventory
        </Link>
      </>
    )

  const { product, variant } = row
  const history = movements.filter((movement) => movement.variantId === row.id)
  const outlook = stockOutlook(variant)
  const title = [product.shortName ?? product.name, variantName(variant)].filter(Boolean).join(' ')
  // The picker lists the current store's items, plus this one when it was opened from another store.
  const choices = rows.some((entry) => entry.id === row.id) ? rows : [row, ...rows]

  const adjustModal = adjusting && (
    <AdjustStockModal
      rows={[row]}
      variantId={row.id}
      onClose={() => setAdjusting(false)}
      onSave={(id, onHand, details) => {
        setStock(id, onHand, { ...details, by: user.name })
        setNotice(`${row.name} now has ${onHand} on hand.`)
        setAdjusting(false)
      }}
    />
  )
  const signed = (change) => (change > 0 ? `+${change}` : `–${Math.abs(change)}`)
  const changeTone = (change) => (change > 0 ? 'text-[#027a48]' : 'text-[#b42318]')

  // On a phone the item is named in the top bar, over its counts and then the changes as a list.
  if (!desktop)
    return (
      <>
        <PageHeader title={product.name} mobileSubtitle={[variantName(variant), `SKU ${variant.sku}`].filter(Boolean).join(' · ')} />
        <section className="flex flex-col gap-3 rounded-[16px] border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-[#111]">Stock</h2>
            <button type="button" aria-haspopup="dialog" onClick={() => setAdjusting(true)} className={`${textLink} text-[13px]`}>
              Adjust stock
            </button>
          </div>
          <dl className="flex flex-col gap-3 text-[13px]">
            {[
              ['On hand', variant.onHand],
              ['Reserved', variant.reserved],
              ['Available', available(variant)],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-0.5">
                <dt className="text-[#4a4a4a]">{label}</dt>
                <dd className="font-medium text-[#111]">{value.toLocaleString('en-GB')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
          {notice}
        </p>
        <section className="flex flex-col rounded-[16px] border border-line bg-white px-4 pt-4 pb-1">
          <h2 className="text-[15px] font-semibold text-[#111]">Stock history</h2>
          <p className="mt-1 text-[12px] text-[#6b6b6b]">
            {variant.sold30.toLocaleString('en-GB')} sold in 30 days · runs out in {outlook.runsOut}
          </p>
          <ul className="mt-1 flex flex-col">
            {history.map((movement) => (
              <li key={movement.id} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[13px] font-medium text-[#111]">{movement.reason}</span>
                  <span className="truncate text-[12px] text-[#6b6b6b]">
                    {[`${movement.date}, ${movement.time}`, movement.by, movement.reference].filter(Boolean).join(' · ')}
                  </span>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-0.5">
                  <span className={`text-[13px] font-semibold ${changeTone(movement.change)}`}>{signed(movement.change)}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{movement.after} after</span>
                </div>
              </li>
            ))}
          </ul>
          {history.length === 0 && <p className="py-3 text-[13px] text-[#6b6b6b]">No stock changes recorded for this item yet.</p>}
        </section>
        {adjustModal}
      </>
    )

  return (
    <>
      <Breadcrumb to="/admin/inventory" parent="Inventory">
        Stock history
      </Breadcrumb>
      <PageHeader title={`Stock history · ${title}`} actions={<Button onClick={() => setAdjusting(true)}>Adjust stock</Button>}>
        Every change to stock, who made it and why.
      </PageHeader>
      <div className="flex flex-wrap items-center gap-2.5">
        <FilterSelect label="Product" value={row.id} options={choices.map((entry) => ({ value: entry.id, label: entry.name }))} onChange={(id) => navigate(`/admin/inventory/history/${id}`, { replace: true })} />
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <Tile label="On hand" value={variant.onHand.toLocaleString('en-GB')} />
        <Tile label="Sold (30 days)" value={variant.sold30.toLocaleString('en-GB')} note={`≈ ${outlook.weekly} a week`} />
        <Tile label="Runs out in" value={outlook.runsOut} note={outlook.reorder} noteTone={outlook.selling ? 'text-[#b42318]' : undefined} />
      </div>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[900px]`}>
            <colgroup>
              <col />
              <col className="w-[126px]" />
              <col className="w-[106px]" />
              <col className="w-[276px]" />
              <col className="w-[176px]" />
              <col className="w-[170px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className={`${table.headCell} pr-4 pl-5`}>Date</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>Change</th>
                <th scope="col" className={`${table.headCell} pr-4 text-right`}>After</th>
                <th scope="col" className={`${table.headCell} pr-4`}>Reason</th>
                <th scope="col" className={`${table.headCell} pr-4`}>BY</th>
                <th scope="col" className={`${table.headCell} pr-5`}>Reference</th>
              </tr>
            </thead>
            <tbody>
              {history.map((movement) => {
                const to = referenceLink(movement.reference)
                return (
                  <tr key={movement.id} className={`${table.row} last:border-b-0`}>
                    <td className="py-[14px] pr-4 pl-5">
                      <div className="flex flex-col gap-0.5">
                        <span className={table.strong}>{movement.date}</span>
                        <span className={table.sub}>{movement.time}</span>
                      </div>
                    </td>
                    <td className={`py-[14px] pr-4 text-right text-[14px] font-medium ${changeTone(movement.change)}`}>{signed(movement.change)}</td>
                    <td className={`${table.cell} pr-4 text-right`}>{movement.after}</td>
                    <td className={`${table.cell} truncate pr-4`}>{movement.reason}</td>
                    <td className={`${table.cell} truncate pr-4`}>{movement.by}</td>
                    <td className={`${table.cell} truncate pr-5`}>
                      {to ? (
                        <Link to={to} className={`${textLink} font-normal`}>
                          {movement.reference}
                        </Link>
                      ) : (
                        movement.reference || '—'
                      )}
                    </td>
                  </tr>
                )
              })}
              {history.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No stock changes recorded for this item yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {adjustModal}
    </>
  )
}

export default StockHistory
