import { useMemo, useState } from 'react'
import downloadIcon from '../../assets/icons/download-16.svg'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import ReportStats from '../../components/reports/ReportStats'
import ShareBar from '../../components/reports/ShareBar'
import { reportTable } from '../../components/reports/reportTable'
import StatusPill from '../../components/StatusPill'
import { card } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { useCatalogue } from '../../data/productsStore'
import { fileDate, formatGhs, periodDates, periodOptions, productReport, productsCsvRows } from '../../data/reports'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

function ProductPerformance() {
  const [periodId, setPeriodId] = useState('30d')
  const [notice, setNotice] = useState('')
  const { storeId } = useAdmin()
  const { orders, returns } = useOrders()
  const { products } = useCatalogue()
  // The chosen store's products and what they sold.
  const { stats, rows } = useMemo(
    () => productReport(orders.filter((order) => order.store === storeId), products.filter((product) => product.storeId === storeId), returns, periodId),
    [orders, products, returns, storeId, periodId],
  )

  const exportRows = () => {
    downloadCsv(`product-performance-${periodId}-${fileDate()}.csv`, productsCsvRows(rows))
    setNotice('Product performance downloaded.')
  }

  return (
    <>
      <PageHeader
        title="Product performance"
        actions={
          <>
            <FilterSelect label="" value={periodId} options={periodOptions} onChange={setPeriodId} />
            <Button variant="secondary" icon={downloadIcon} onClick={exportRows}>
              Export
            </Button>
          </>
        }
      >
        Which products sell, which sit, and what to restock. {periodDates(periodId)}.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <ReportStats stats={stats} />
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${reportTable.table} min-w-[900px]`}>
            <caption className="sr-only">Sales and stock per product</caption>
            <colgroup>
              <col />
              <col className="w-[126px]" />
              <col className="w-[86px]" />
              <col className="w-[136px]" />
              <col className="w-[156px]" />
              <col className="w-[116px]" />
              <col className="w-[130px]" />
            </colgroup>
            <thead>
              <tr className={reportTable.headRow}>
                <th scope="col" className={`${reportTable.headCell} pr-4 pl-5`}>Product</th>
                <th scope="col" className={`${reportTable.headCell} pr-4`}>Store</th>
                <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Units</th>
                <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Revenue</th>
                <th scope="col" className={`${reportTable.headCell} pr-4`}>Share</th>
                <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Stock left</th>
                <th scope="col" className={`${reportTable.headCell} pr-5`}>
                  <span className="sr-only">Stock status</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className={reportTable.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <span className="truncate text-[14px] font-semibold text-[#111]">{row.name}</span>
                      <span className="truncate text-[12px] text-[#6b6b6b]">{row.sku}</span>
                    </div>
                  </td>
                  <td className={`${reportTable.cell} pr-4`}>{row.store}</td>
                  <td className={`${reportTable.cell} pr-4 text-right`}>{row.units}</td>
                  <td className={`${reportTable.cell} pr-4 text-right`}>{formatGhs(row.revenue)}</td>
                  <td className="py-[14px] pr-4">
                    <ShareBar share={row.share} />
                  </td>
                  <td className={`${reportTable.cell} pr-4 text-right`}>{row.stock}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={row.health.tone} className="rounded-[10px]">
                      {row.health.label}
                    </StatusPill>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[14px] text-[#6b6b6b]">
                    This store has no products yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default ProductPerformance
