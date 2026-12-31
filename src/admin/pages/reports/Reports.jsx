import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import downloadWhiteIcon from '../../assets/reports/download-white-16.svg'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import ExportReportModal from '../../components/reports/ExportReportModal'
import RevenueChart from '../../components/reports/RevenueChart'
import ShareBar from '../../components/reports/ShareBar'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { downloadCsv } from '../../data/csv'
import { useCatalogue } from '../../data/productsStore'
import { fileDate, formatGhs, overview, overviewCsvRows, periodOptions, quickReports } from '../../data/reports'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const cardTitle = 'text-[14px] font-semibold text-[#1f1d1a]'
const cardNote = 'text-[12px] text-[#7a7772]'
const empty = 'text-[13px] text-[#7a7772]'
const reportButton = `flex w-full items-center gap-2.5 rounded-[10px] border px-3 py-2.5 text-left text-[14px] font-medium text-[#1f1d1a] transition-colors hover:bg-[#fbfaf9] ${focusRing}`

function StatCard({ stat }) {
  return (
    <div className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-[14px] px-5 py-[18px]`}>
      <p className="text-[14px] font-medium text-[#4a4a4a]">
        {stat.to ? (
          <Link to={stat.to} className={`rounded-[4px] hover:underline ${focusRing}`}>
            {stat.label}
          </Link>
        ) : (
          stat.label
        )}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 whitespace-nowrap">
        <span className="text-[30px] font-semibold text-[#111]">{stat.value}</span>
        {stat.note && <span className={`text-[12px] font-medium ${stat.note.startsWith('↓') ? 'text-[#b42318]' : 'text-[#027a48]'}`}>{stat.note}</span>}
      </p>
    </div>
  )
}

function Reports() {
  const [periodId, setPeriodId] = useState('30d')
  const [exporting, setExporting] = useState(false)
  const [notice, setNotice] = useState('')
  const { storeId } = useAdmin()
  const { orders } = useOrders()
  const { products: catalogue } = useCatalogue()
  // Everything here is the chosen store's.
  const mine = useMemo(() => ({ orders: orders.filter((order) => order.store === storeId), products: catalogue.filter((product) => product.storeId === storeId) }), [orders, catalogue, storeId])
  const period = useMemo(() => overview(mine.orders, mine.products, periodId), [mine, periodId])
  const products = period.topProducts
  const downloads = quickReports(mine)

  const save = (file, rows, label) => {
    downloadCsv(`${file}-${fileDate()}.csv`, rows)
    setNotice(`${label} downloaded.`)
  }

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          <>
            <Button variant="secondary" aria-haspopup="dialog" onClick={() => setExporting(true)}>
              Export
            </Button>
            <FilterSelect label="" value={periodId} options={periodOptions} onChange={setPeriodId} />
            <Button icon={downloadWhiteIcon} onClick={() => save('reports-overview', overviewCsvRows(period), 'Report')}>
              Download report
            </Button>
          </>
        }
      >
        Sales, products and customers at a glance.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-wrap gap-4">
        {period.stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      <div className="flex flex-col items-stretch gap-4 xl:flex-row">
        <section aria-labelledby="reports-revenue-title" className={`${card} flex min-w-0 flex-1 flex-col gap-4 border-[#e7e5e1] px-6 py-[22px]`}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <h2 id="reports-revenue-title" className={cardTitle}>
                Revenue over time
              </h2>
              <p className={cardNote}>{period.chartNote}</p>
            </div>
            <ul className="flex items-center gap-[14px] text-[12px] font-medium whitespace-nowrap text-[#5b5853]">
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-brand" />
                This period
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2.5 rounded-full bg-[#b3b3b3]" />
                Previous period
              </li>
            </ul>
          </div>
          <RevenueChart series={period.series} />
        </section>
        <section aria-labelledby="reports-category-title" className={`${card} flex w-full flex-col gap-4 border-[#e7e5e1] px-6 py-[22px] xl:w-[360px] xl:shrink-0`}>
          <div className="flex flex-col gap-0.5">
            <h2 id="reports-category-title" className={cardTitle}>
              Sales by category
            </h2>
            <p className={cardNote}>Share of revenue</p>
          </div>
          <ul className="flex flex-col gap-4">
            {period.categories.length === 0 && <li className={empty}>Nothing sold in this period yet.</li>}
            {period.categories.map((row) => (
              <li key={row.label} className="flex flex-col gap-1.5">
                <div className="flex items-center gap-3 text-[13px] text-[#1f1d1a]">
                  <span className="min-w-0 flex-1 font-medium">{row.label}</span>
                  <span className="font-semibold">{row.share}%</span>
                </div>
                {/* The best seller's bar nearly fills the track, as drawn; the rest scale against it. */}
                <ShareBar variant="pill" share={(row.share / period.categories[0].share) * 85} />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="flex flex-col items-start gap-4 xl:flex-row">
        <section aria-labelledby="reports-products-title" className={`${card} flex w-full min-w-0 flex-1 flex-col gap-3 overflow-hidden border-[#e7e5e1] pt-[22px]`}>
          <div className="flex items-center gap-3 px-6 font-semibold text-[#1f1d1a]">
            <h2 id="reports-products-title" className="min-w-0 flex-1 text-[17px]">
              Top products
            </h2>
            <Link to="/admin/reports/products" className={`rounded-[4px] text-[13px] whitespace-nowrap hover:underline ${focusRing}`}>
              See all →
            </Link>
          </div>
          <div className="relative overflow-x-auto">
            <table className={`${table.table} min-w-[460px]`}>
              <colgroup>
                <col />
                <col className="w-[66px]" />
                <col className="w-[120px]" />
              </colgroup>
              <thead>
                <tr className={table.headRow}>
                  <th scope="col" className={`${table.headCell} pr-4 pl-5`}>Product</th>
                  <th scope="col" className={`${table.headCell} pr-4 text-right`}>Sold</th>
                  <th scope="col" className={`${table.headCell} pr-5 text-right`}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.key} className={`${table.row} last:border-b-0`}>
                    <td className="py-[14px] pr-4 pl-5">
                      <div className="flex items-center gap-3">
                        {product.image ? <img src={product.image} alt="" className="size-10 shrink-0 rounded-[10px] object-cover" /> : <span aria-hidden="true" className="size-10 shrink-0 rounded-[10px] bg-[#efeeeb]" />}
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <Link to="/admin/products" className={`${table.title} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                            {product.name}
                          </Link>
                          <span className={table.sub}>{product.category}</span>
                        </div>
                      </div>
                    </td>
                    <td className={`${table.cell} pr-4 text-right`}>{product.sold}</td>
                    <td className={`${table.cell} pr-5 text-right whitespace-nowrap`}>{formatGhs(product.revenue)}</td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-[13px] text-[#7a7772]">
                      Nothing sold in this period yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="reports-region-title" className={`${card} flex w-full flex-col gap-4 border-[#e7e5e1] px-6 py-[22px] xl:w-[320px] xl:shrink-0`}>
          <div className="flex flex-col gap-0.5">
            <h2 id="reports-region-title" className={cardTitle}>
              <Link to="/admin/reports/customers" className={`rounded-[4px] hover:underline ${focusRing}`}>
                Where orders go
              </Link>
            </h2>
            <p className={cardNote}>Share of orders by region</p>
          </div>
          <ul className="flex flex-col gap-4">
            {period.regions.length === 0 && <li className={empty}>No orders in this period yet.</li>}
            {period.regions.map((row) => (
              <li key={row.label} className="flex items-center gap-2.5 text-[13px] text-[#1f1d1a]">
                <span className="w-[100px] shrink-0 font-medium">{row.label}</span>
                <ShareBar variant="pill" share={(row.share / period.regions[0].share) * 97} className="min-w-0 flex-1" />
                <span className="w-8 shrink-0 text-right font-semibold">{row.share}%</span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="reports-download-title" className={`${card} flex w-full flex-col gap-2.5 border-[#e7e5e1] px-6 py-[22px] xl:w-[280px] xl:shrink-0`}>
          <div className="flex flex-col gap-0.5">
            <h2 id="reports-download-title" className={cardTitle}>
              Download reports
            </h2>
            <p className={cardNote}>Spreadsheet files (CSV)</p>
          </div>
          <ul className="flex flex-col gap-2.5">
            {downloads.map((report) => (
              <li key={report.label}>
                {report.to ? (
                  <Link to={report.to} className={`${reportButton} border-brand`}>
                    <span className="min-w-0 flex-1">{report.label}</span>
                    <img src={downloadIcon} alt="" className="shrink-0" />
                  </Link>
                ) : (
                  <button type="button" onClick={() => save(report.file, report.rows(), report.label)} className={`${reportButton} border-[#e7e5e1]`}>
                    <span className="min-w-0 flex-1">{report.label}</span>
                    <img src={downloadIcon} alt="" className="shrink-0" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
      {exporting && (
        <ExportReportModal
          onClose={() => setExporting(false)}
          onDone={(message) => {
            setExporting(false)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

export default Reports
