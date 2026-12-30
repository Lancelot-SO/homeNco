import { useState } from 'react'
import { Link } from 'react-router'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import { focusRing } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { formatGhsExact } from '../../data/orders'
import { advanceReturn, returnNext, returnStatuses, returnTabs, returnsCsvRows } from '../../data/ordersReturns'
import { useOrders } from '../../session/orders'

const pageSize = 10
const head = 'py-3 pr-4 text-left text-[12px] leading-[1.5] font-semibold whitespace-nowrap text-[#6b6b6b]'
const cell = 'py-[14px] pr-4 text-[14px] leading-[1.5] text-[#111]'

function Returns() {
  const { returns, updateReturn } = useOrders()
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [notice, setNotice] = useState('')

  const shown = tab === 'all' ? returns : returns.filter((entry) => entry.status === tab)
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const advance = (entry) => {
    updateReturn(entry.id, advanceReturn(entry))
    setNotice(`${entry.id}: ${returnNext[entry.status].event.toLowerCase()}.`)
  }

  return (
    <>
      <PageHeader
        title="Returns"
        actions={
          <Button variant="secondary" onClick={() => downloadCsv('returns.csv', returnsCsvRows(shown))}>
            Export
          </Button>
        }
      >
        Approve returns, book pickups and send refunds.
      </PageHeader>
      <div role="group" aria-label="Return status" className="flex flex-wrap gap-2">
        {returnTabs.map((entry) => {
          const current = entry.id === tab
          const count = entry.id === 'all' ? returns.length : returns.filter((item) => item.status === entry.id).length
          return (
            <button
              key={entry.id}
              type="button"
              aria-pressed={current}
              onClick={() => {
                setTab(entry.id)
                setPage(1)
              }}
              className={`flex items-center gap-1.5 rounded-[10px] border px-[14px] py-2 leading-[1.5] whitespace-nowrap transition-colors ${focusRing} ${current ? 'border-brand bg-brand' : 'border-line bg-white hover:bg-[#f6f5f3]'}`}
            >
              <span className={`text-[13px] font-medium ${current ? 'text-white' : 'text-[#111]'}`}>{entry.label}</span>
              <span className={`text-[12px] font-semibold ${current ? 'text-[#b3b3b3]' : 'text-[#6b6b6b]'}`}>{count}</span>
            </button>
          )
        })}
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="overflow-hidden rounded-[14px] border border-line bg-white">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[1000px] table-fixed border-collapse">
            <colgroup>
              <col className="w-[104px]" />
              <col className="w-[190px]" />
              <col />
              <col className="w-[126px]" />
              <col className="w-[136px]" />
              <col className="w-[138px]" />
              <col className="w-[156px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${head} pl-5`}>Return</th>
                <th scope="col" className={head}>Customer</th>
                <th scope="col" className={head}>Item · reason</th>
                <th scope="col" className={head}>Refund</th>
                <th scope="col" className={head}>Method</th>
                <th scope="col" className={head}>Status</th>
                <th scope="col" className={`${head} pr-5`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => {
                const status = returnStatuses[entry.status]
                const next = returnNext[entry.status]
                const to = `/admin/orders/returns/${entry.id}`
                return (
                  <tr key={entry.id} className="relative border-t border-line transition-colors hover:bg-[#fbfaf9]">
                    <td className={`${cell} pl-5`}>
                      <Link to={to} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {entry.id}
                      </Link>
                    </td>
                    <td className={cell}>
                      <div className="flex items-center gap-2.5">
                        <Avatar initials={entry.customer.initials} className="text-[11px]! font-semibold!" />
                        <span className="truncate font-medium">{entry.customer.name}</span>
                      </div>
                    </td>
                    <td className={`${cell} truncate`}>
                      {entry.item} · {entry.reason}
                    </td>
                    <td className={`${cell} whitespace-nowrap`}>{formatGhsExact(entry.amount)}</td>
                    <td className={`${cell} truncate`}>{entry.method}</td>
                    <td className="py-[14px] pr-4">
                      <span className={`inline-flex rounded-[10px] px-2.5 py-1 text-[12px] leading-[1.5] font-semibold whitespace-nowrap ${status.pill}`}>{status.label}</span>
                    </td>
                    <td className="py-[14px] pr-5">
                      <div className="relative z-10 inline-flex">
                        {/* Sending money is confirmed on the return's own page. */}
                        {next && entry.status !== 'received' ? (
                          <Button onClick={() => advance(entry)} aria-label={`${next.label}: return ${entry.id}`} className="leading-[1.5]">
                            {next.label}
                          </Button>
                        ) : (
                          <Button variant={next ? 'primary' : 'secondary'} to={to} aria-label={`${next ? 'Refund' : 'View'}: return ${entry.id}`} className="leading-[1.5]">
                            {next ? 'Refund' : 'View'}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {rows.length === 0 && (
                <tr className="border-t border-line">
                  <td colSpan={7} className="px-5 py-10 text-center text-[14px] text-[#6b6b6b]">
                    No returns here right now.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {pageCount > 1 && (
          <div className="border-t border-line">
            <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
              Showing {(currentPage - 1) * pageSize + 1}–{(currentPage - 1) * pageSize + rows.length} of {shown.length} returns
            </Pagination>
          </div>
        )}
      </div>
      <p className="rounded-[12px] bg-[#f5f5f5] p-4 text-[13px] leading-[1.5] text-[#4a4a4a]">
        <span className="block max-w-[900px]">Policy: 7 days from delivery. Damaged or wrong items are collected free and refunded in full, including delivery. Refunds go back to the original payment method.</span>
      </p>
    </>
  )
}

export default Returns
