import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import ReportStats from '../../components/reports/ReportStats'
import ShareBar from '../../components/reports/ShareBar'
import { reportTable } from '../../components/reports/reportTable'
import { card, focusRing } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { useCustomers } from '../../data/customersStore'
import { count, customerReport, customersCsvRows, fileDate } from '../../data/reports'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

// Height of the tallest bar; the others scale against it.
const barHeight = 160

function CustomerReport() {
  const [notice, setNotice] = useState('')
  const { storeId } = useAdmin()
  const { orders } = useOrders()
  const { customers } = useCustomers()
  // The chosen store's orders, and the customers who have bought from it.
  const report = useMemo(
    () => customerReport(orders.filter((order) => order.store === storeId), customers.filter((customer) => customer.stores.includes(storeId))),
    [orders, customers, storeId],
  )
  const { newByMonth } = report
  const most = Math.max(1, ...newByMonth.map((row) => row.customers))

  const exportRows = () => {
    downloadCsv(`customer-report-${fileDate()}.csv`, customersCsvRows(report))
    setNotice('Customer report downloaded.')
  }

  return (
    <>
      <PageHeader
        title="Customers"
        actions={
          <Button variant="secondary" icon={downloadIcon} onClick={exportRows}>
            Export
          </Button>
        }
      >
        Who buys, where they live and how often they come back. {report.dates}.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <ReportStats stats={report.stats} />
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <section aria-labelledby="customer-report-area" className={`${card} flex w-full min-w-0 flex-1 flex-col gap-4 p-6`}>
          <h2 id="customer-report-area" className="text-[16px] font-semibold text-[#111]">
            Orders by area
          </h2>
          <div className="overflow-hidden rounded-[12px] border border-line">
            <div className="relative overflow-x-auto">
              <table className={`${reportTable.table} min-w-[420px]`}>
                <colgroup>
                  <col />
                  <col className="w-[96px]" />
                  <col className="w-[180px]" />
                </colgroup>
                <thead>
                  <tr className={reportTable.headRow}>
                    <th scope="col" className={`${reportTable.headCell} pr-4 pl-5`}>Area</th>
                    <th scope="col" className={`${reportTable.headCell} pr-4 text-right`}>Orders</th>
                    <th scope="col" className={`${reportTable.headCell} pr-5`}>Share</th>
                  </tr>
                </thead>
                <tbody>
                  {report.areas.map((row) => (
                    <tr key={row.area} className={`${reportTable.row} transition-colors hover:bg-[#fbfaf9]`}>
                      <td className={`${reportTable.strong} pr-4 pl-5`}>
                        <Link to="/admin/customers" className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                          {row.area}
                        </Link>
                      </td>
                      <td className={`${reportTable.cell} pr-4 text-right`}>{count(row.orders)}</td>
                      <td className="py-[14px] pr-5">
                        <ShareBar share={row.share} />
                      </td>
                    </tr>
                  ))}
                  {report.areas.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-5 py-8 text-center text-[13px] text-[#6b6b6b]">
                        No orders in the last 30 days.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
        <section aria-labelledby="customer-report-new" className={`${card} flex w-full min-w-0 flex-1 flex-col gap-4 p-6`}>
          <h2 id="customer-report-new" className="text-[16px] font-semibold text-[#111]">
            New vs returning
          </h2>
          <ul aria-label="New customers per month" className="flex items-end gap-2.5">
            {newByMonth.map((row, index) => {
              const current = index === newByMonth.length - 1
              return (
                <li key={row.month} title={`${row.customers} new customers`} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <span className="sr-only">{row.customers} new customers in</span>
                  <span aria-hidden="true" style={{ height: Math.max(4, (row.customers / most) * barHeight) }} className={`w-full rounded-[6px] ${current ? 'bg-brand' : 'bg-[#d9d9d9]'}`} />
                  <span className="text-[11px] text-[#6b6b6b]">{row.month}</span>
                </li>
              )
            })}
          </ul>
          <dl className="flex flex-col gap-4">
            {report.facts.map((fact) => (
              <div key={fact.label} className="flex items-start justify-between gap-4 py-0.5 text-[13px]">
                <dt className="text-[#4a4a4a]">{fact.label}</dt>
                <dd className="font-medium text-[#111]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  )
}

export default CustomerReport
