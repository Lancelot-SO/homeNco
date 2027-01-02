import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import calendarIcon from '../../assets/reports/calendar-15.svg'
import downloadSmallIcon from '../../assets/reports/download-14.svg'
import downloadIcon from '../../assets/reports/download-15.svg'
import downloadWhiteIcon from '../../assets/reports/download-white-15.svg'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import ExportReportModal from '../../components/reports/ExportReportModal'
import ShareBar from '../../components/reports/ShareBar'
import SearchInput from '../../components/SearchInput'
import { focusRing } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import {
  datesLabel,
  fileDate,
  formatGhs,
  formatGhsExact,
  paymentMethods,
  rangeDays,
  reportStore,
  reportStores,
  statusLabel,
  storeReportCsvRows,
  storeSales,
  transactionRanges,
  transactionsCsvRows,
  transactionsOf,
  transactionStatuses,
} from '../../data/reports'
import { useOrders } from '../../session/orders'

const pageSize = 7
const panel = 'rounded-[16px] border border-[#e6e6e6] bg-white'
const headCell = 'py-3 text-left text-[12px] font-medium whitespace-nowrap text-[#737373]'
const cell = 'text-[14px] whitespace-nowrap text-[#1c1c1c]'

const storeOptions = [{ value: 'all', label: 'All' }, ...reportStores.map((store) => ({ value: store.id, label: store.name }))]
const methodOptions = [{ value: 'all', label: 'All' }, ...paymentMethods.map((method) => ({ value: method.id, label: method.label }))]
const statusOptions = [{ value: 'all', label: 'All' }, ...Object.entries(transactionStatuses).map(([value, status]) => ({ value, label: status.label }))]

function Dot({ color, className = 'size-2' }) {
  return <span aria-hidden="true" style={{ backgroundColor: color }} className={`shrink-0 rounded-full ${className}`} />
}

// `selected` marks the store the tabs are on.
function StoreCard({ sales, selected, onView, onExport }) {
  const store = reportStore(sales.storeId)
  const money = [
    { label: 'Refunds', value: sales.refunds, tone: 'text-[#b42318]' },
    { label: 'Paystack fees (est.)', value: sales.fees, tone: 'text-[#545454]' },
    { label: 'Net payout', value: sales.net, tone: 'text-[#027a48]' },
  ]
  return (
    <section aria-label={store.name} className={`flex min-w-0 flex-1 basis-[340px] flex-col gap-4 rounded-[16px] border bg-white px-6 py-[22px] ${selected ? 'border-brand' : 'border-[#e6e6e6]'}`}>
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" style={{ backgroundColor: store.color }} className="flex size-9 shrink-0 items-center justify-center rounded-[10px] text-[15px] font-bold text-white">
          {store.mark}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="truncate text-[16px] font-semibold text-[#1c1c1c]">{store.name}</h2>
          <p className="truncate text-[12px] text-[#737373]">{store.line}</p>
        </div>
        <p className={`shrink-0 text-[12px] font-medium whitespace-nowrap ${sales.change.startsWith('↓') ? 'text-[#b42318]' : 'text-[#027a48]'}`}>{sales.change}</p>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[13px] text-[#737373]">Gross sales</p>
        <p className="text-[30px] font-semibold text-[#1c1c1c]">{formatGhs(sales.gross)}</p>
        <p className="text-[13px] text-[#545454]">
          {sales.orders} order{sales.orders === 1 ? '' : 's'} · avg {formatGhs(sales.average)}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="flex items-start justify-between text-[12px]">
          <span className="text-[#737373]">Share of all sales</span>
          <span className="font-semibold text-[#1c1c1c]">{sales.share}%</span>
        </p>
        <ShareBar share={sales.share} color={store.color} />
      </div>
      <dl className="flex rounded-[12px] bg-[#f6f6f6] py-3 whitespace-nowrap">
        {money.map((entry) => (
          <div key={entry.label} className="flex min-w-0 flex-1 flex-col gap-[3px] px-[14px]">
            <dt className="text-[11px] text-[#737373]">{entry.label}</dt>
            <dd className={`text-[14px] font-semibold ${entry.tone}`}>{formatGhs(entry.value)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <p className="text-[12px] text-[#737373]">Payment methods</p>
        <div aria-hidden="true" className="flex h-2 gap-0.5 overflow-hidden rounded-[4px]">
          {paymentMethods.map((method, index) => (
            <span key={method.id} style={{ flexGrow: sales.methods[index], backgroundColor: method.color }} className="h-2 min-w-px basis-0" />
          ))}
        </div>
        <ul className="flex flex-wrap gap-x-3 gap-y-1">
          {paymentMethods.map((method, index) => (
            <li key={method.id} className="flex items-center gap-[5px] text-[11px] whitespace-nowrap text-[#545454]">
              <Dot color={method.color} className="size-[7px]" />
              {method.label} {sales.methods[index]}%
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto flex gap-2.5">
        <Button variant="secondary" size={null} onClick={onView} aria-label={`View transactions: ${store.name}`} className="min-w-0 flex-1 px-4 py-2.5 text-[14px]">
          View transactions
        </Button>
        <Button variant="secondary" size={null} icon={downloadIcon} onClick={onExport} aria-label={`Export ${store.name}`} className="px-4 py-2.5 text-[14px]">
          Export
        </Button>
      </div>
    </section>
  )
}

function TransactionsByStore() {
  const [storeId, setStoreId] = useState('all')
  const [range, setRange] = useState('month')
  const [query, setQuery] = useState('')
  const [method, setMethod] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [exporting, setExporting] = useState(false)
  const [notice, setNotice] = useState('')
  const tableHeading = useRef(null)

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const { orders } = useOrders()
  const days = rangeDays(range)
  const transactions = useMemo(() => transactionsOf(orders), [orders])
  const { stores: salesByStore, all: allStoresSales } = useMemo(() => storeSales(orders, days), [orders, days])
  const shown = transactions.filter(
    (row) =>
      row.daysAgo < days &&
      (storeId === 'all' || row.storeId === storeId) &&
      (method === 'all' || row.channel === method) &&
      (status === 'all' || row.status === status) &&
      words.every((word) => `${row.reference} ${row.order} ${row.customer} ${row.phone}`.toLowerCase().replaceAll(' ', '').includes(word)),
  )
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  // The tabs narrow the summary and the payments; every store keeps its card so they can be compared.
  const summary = salesByStore.filter((sales) => storeId === 'all' || sales.storeId === storeId)

  // Changing what is listed goes back to the first page.
  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
  }
  const viewStore = (id) => {
    refine(setStoreId)(id)
    tableHeading.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    tableHeading.current?.focus({ preventScroll: true })
  }
  const exportStore = (id) => {
    downloadCsv(`transactions-${id === 'all' ? 'all-stores' : id}-${fileDate()}.csv`, storeReportCsvRows(id, orders, days))
    setNotice(`${id === 'all' ? 'All stores' : reportStore(id).name} report downloaded.`)
  }
  const exportShown = () => {
    downloadCsv(`transactions-${fileDate()}.csv`, transactionsCsvRows(shown))
    setNotice(`${shown.length} transaction${shown.length === 1 ? '' : 's'} downloaded.`)
  }

  return (
    <>
      <PageHeader
        title="Transactions by store"
        actions={
          <>
            <FilterSelect label="" icon={calendarIcon} value={range} options={transactionRanges} onChange={refine(setRange)} />
            <Button size={null} icon={downloadWhiteIcon} aria-haspopup="dialog" onClick={() => setExporting(true)} className="px-4 py-2.5 text-[14px]">
              Export all stores
            </Button>
          </>
        }
      >
        Track every sale and payment for each brand, and export a report per store or for all three.
      </PageHeader>
      <div role="group" aria-label="Store" className="flex max-w-full gap-1 self-start overflow-x-auto rounded-[12px] bg-[#f6f6f6] p-1 [scrollbar-width:none]">
        {[{ id: 'all', name: 'All stores' }, ...reportStores].map((store) => {
          const active = store.id === storeId
          return (
            <button
              key={store.id}
              type="button"
              aria-pressed={active}
              onClick={() => refine(setStoreId)(store.id)}
              className={`flex shrink-0 items-center gap-2 rounded-[9px] px-4 py-[9px] text-[14px] whitespace-nowrap ${focusRing} ${active ? 'bg-white font-semibold text-[#1c1c1c] shadow-[0_1px_1.5px_0_#00000014]' : 'font-medium text-[#545454] hover:text-[#1c1c1c]'}`}
            >
              {store.color && <Dot color={store.color} />}
              {store.name}
            </button>
          )
        })}
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-wrap items-stretch gap-5">
        {salesByStore.map((sales) => (
          <StoreCard key={sales.storeId} sales={sales} selected={sales.storeId === storeId} onView={() => viewStore(sales.storeId)} onExport={() => exportStore(sales.storeId)} />
        ))}
      </div>
      <section aria-labelledby="transactions-summary-title" className={`${panel} overflow-hidden`}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-[18px]">
          <h2 id="transactions-summary-title" className="min-w-0 flex-1 text-[17px] font-semibold text-[#1c1c1c]">
            Store summary
          </h2>
          <p className="text-[13px] whitespace-nowrap text-[#737373]">{datesLabel(days)} · all payment methods</p>
        </div>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1100px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[80px]" />
              <col className="w-[130px]" />
              <col className="w-[110px]" />
              <col className="w-[120px]" />
              <col className="w-[130px]" />
              <col className="w-[76px]" />
              <col className="w-[76px]" />
              <col className="w-[76px]" />
              <col className="w-[76px]" />
              <col className="w-[86px]" />
            </colgroup>
            <thead>
              <tr className="border-t border-[#e6e6e6] bg-[#f6f6f6]">
                <th scope="col" className={`${headCell} pl-6`}>Store</th>
                {['Orders', 'Gross sales', 'Refunds', 'Paystack fees (est.)', 'Net payout', ...paymentMethods.map((entry) => entry.label)].map((label) => (
                  <th key={label} scope="col" className={`${headCell} text-right`}>
                    {label}
                  </th>
                ))}
                <th scope="col" className="pr-6">
                  <span className="sr-only">Export</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.map((sales) => {
                const store = reportStore(sales.storeId)
                return (
                  <tr key={sales.storeId} className="border-t border-[#e6e6e6]">
                    <th scope="row" className="py-4 pl-6 text-left text-[14px] font-semibold text-[#1c1c1c]">
                      <span className="flex items-center gap-2 whitespace-nowrap">
                        <Dot color={store.color} />
                        {store.name}
                      </span>
                    </th>
                    <td className={`${cell} text-right`}>{sales.orders}</td>
                    <td className={`${cell} text-right`}>{formatGhs(sales.gross)}</td>
                    <td className={`${cell} text-right text-[#b42318]`}>−{formatGhs(sales.refunds)}</td>
                    <td className={`${cell} text-right text-[#b42318]`}>−{formatGhs(sales.fees)}</td>
                    <td className={`${cell} text-right`}>{formatGhs(sales.net)}</td>
                    {sales.methods.map((share, index) => (
                      <td key={paymentMethods[index].id} className={`${cell} text-right`}>
                        {share}%
                      </td>
                    ))}
                    <td className="pr-6 text-right">
                      <button type="button" onClick={() => exportStore(sales.storeId)} aria-label={`Export ${store.name}`} className={`inline-flex rounded-[8px] border border-[#e6e6e6] px-2 py-1.5 align-middle hover:bg-[#f6f6f6] ${focusRing}`}>
                        <img src={downloadSmallIcon} alt="" />
                      </button>
                    </td>
                  </tr>
                )
              })}
              {storeId === 'all' && (
                <tr className="bg-[#fbfaf9] font-semibold">
                  <th scope="row" className="py-4 pl-6 text-left text-[14px] font-semibold text-[#1c1c1c]">
                    All stores
                  </th>
                  <td className={`${cell} text-right`}>{allStoresSales.orders}</td>
                  <td className={`${cell} text-right`}>{formatGhs(allStoresSales.gross)}</td>
                  <td className={`${cell} text-right text-[#b42318]`}>−{formatGhs(allStoresSales.refunds)}</td>
                  <td className={`${cell} text-right text-[#b42318]`}>−{formatGhs(allStoresSales.fees)}</td>
                  <td className={`${cell} text-right`}>{formatGhs(allStoresSales.net)}</td>
                  {allStoresSales.methods.map((share, index) => (
                    <td key={paymentMethods[index].id} className={`${cell} text-right`}>
                      {share}%
                    </td>
                  ))}
                  <td className="pr-6 text-right">
                    <button type="button" onClick={() => exportStore('all')} aria-label="Export all stores" className={`inline-flex rounded-[8px] border border-[#e6e6e6] bg-white px-2 py-1.5 align-middle hover:bg-[#f6f6f6] ${focusRing}`}>
                      <img src={downloadSmallIcon} alt="" />
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 ref={tableHeading} tabIndex={-1} className="min-w-0 flex-1 basis-[160px] scroll-mt-6 text-[20px] font-semibold text-[#1c1c1c] outline-none">
          Transactions
        </h2>
        <SearchInput value={query} onChange={refine(setQuery)} label="Search transactions" placeholder="Search reference, order or phone" className="w-[300px]" />
        <FilterSelect label="Store" value={storeId} options={storeOptions} onChange={refine(setStoreId)} />
        <FilterSelect label="Method" value={method} options={methodOptions} onChange={refine(setMethod)} />
        <FilterSelect label="Status" value={status} options={statusOptions} onChange={refine(setStatus)} />
        <Button variant="secondary" size={null} icon={downloadIcon} onClick={exportShown} className="px-4 py-2.5 text-[14px]">
          Export
        </Button>
      </div>
      <div className={`${panel} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1160px] table-fixed border-collapse">
            <caption className="sr-only">Payments</caption>
            <colgroup>
              <col className="w-[150px]" />
              <col className="w-[110px]" />
              <col className="w-[150px]" />
              <col />
              <col className="w-[170px]" />
              <col className="w-[130px]" />
              <col className="w-[150px]" />
              <col className="w-[180px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f6f6f6]">
                <th scope="col" className={`${headCell} pl-6`}>Reference</th>
                <th scope="col" className={headCell}>Order</th>
                <th scope="col" className={headCell}>Store</th>
                <th scope="col" className={headCell}>Customer</th>
                <th scope="col" className={headCell}>Method</th>
                <th scope="col" className={`${headCell} pr-7 text-right`}>Amount</th>
                <th scope="col" className={`${headCell} pl-1`}>Date</th>
                <th scope="col" className={`${headCell} pr-6`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const store = reportStore(row.storeId)
                return (
                  <tr key={row.order} className="relative border-t border-[#e6e6e6] transition-colors hover:bg-[#fbfaf9]">
                    <td className={`${cell} py-[15px] pl-6`}>{row.reference}</td>
                    <td className={cell}>
                      <Link to={`/admin/orders/${row.order}`} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {row.order}
                      </Link>
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f6f6f6] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#1c1c1c]">
                        <Dot color={store.color} className="size-[7px]" />
                        {store.name}
                      </span>
                    </td>
                    <td className="pr-3">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-[14px] font-medium text-[#1c1c1c]">{row.customer}</span>
                        <span className="truncate text-[12px] text-[#737373]">{row.phone}</span>
                      </div>
                    </td>
                    <td className={cell}>{row.method}</td>
                    <td className={`${cell} pr-7 text-right font-semibold`}>{formatGhsExact(row.amount)}</td>
                    <td className={`${cell} pl-1`}>{row.when}</td>
                    <td className="pr-6">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium whitespace-nowrap ${transactionStatuses[row.status].classes}`}>{statusLabel(row)}</span>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="border-t border-[#e6e6e6] px-6 py-10 text-center text-[14px] text-[#545454]">
                    No transactions match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-[#737373]">{shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${shown.length.toLocaleString('en-GB')} transactions` : 'No transactions to show'}</p>
        <nav aria-label="Pages" className="flex gap-2">
          <Button variant="secondary" size={null} disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="px-4 py-2.5 text-[14px]">
            Previous
          </Button>
          <Button variant="secondary" size={null} disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)} className="px-4 py-2.5 text-[14px]">
            Next
          </Button>
        </nav>
      </div>
      {exporting && (
        <ExportReportModal
          initialStores={storeId === 'all' ? undefined : [storeId]}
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

export default TransactionsByStore
