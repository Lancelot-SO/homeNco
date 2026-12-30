import { useState } from 'react'
import { Link } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import arrowRightIcon from '../../assets/payments/arrow-right-14.svg'
import arrowUpRightIcon from '../../assets/payments/arrow-up-right-16.svg'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import Pagination from '../../components/Pagination'
import SearchInput from '../../components/SearchInput'
import StatusPill from '../../components/StatusPill'
import PaymentDrawer from '../../components/payments/PaymentDrawer'
import StatCard from '../../components/payments/StatCard'
import { card, focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { useIsDesktop } from '../../components/useIsDesktop'
import { downloadCsv } from '../../data/csv'
import { formatGhs } from '../../data/orders'
import {
  formatMoney,
  highFailureRate,
  methodFilters,
  methodsSummary,
  paymentMethods,
  paymentStats,
  payoutsSummary,
  seedTransactions,
  statusFilters,
  statusLabel,
  transactionDate,
  transactionStatuses,
  transactionsCsvRows,
} from '../../data/payments'
import { stores } from '../../data/stores'
import MobilePayments from './MobilePayments'

const pageSize = 8
const storeFilters = [{ value: 'all', label: 'All' }, ...stores.map((store) => ({ value: store.id, label: store.name }))]
const methodCell = 'py-2 text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'

function DesktopPayments() {
  const [transactions, setTransactions] = useState(seedTransactions)
  const [query, setQuery] = useState('')
  const [store, setStore] = useState('all')
  const [method, setMethod] = useState('all')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [openRef, setOpenRef] = useState(null)
  const [notice, setNotice] = useState('')

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = transactions.filter(
    (transaction) =>
      (store === 'all' || transaction.store === store) &&
      (method === 'all' || transaction.method === method) &&
      (status === 'all' || transaction.status === status) &&
      words.every((word) => `${transaction.ref} ${transaction.order} ${transaction.customer.name} ${transaction.customer.phone}`.toLowerCase().replaceAll(' ', '').includes(word.replaceAll(' ', ''))),
  )
  const pageCount = Math.max(1, Math.ceil(shown.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const rows = shown.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const open = transactions.find((transaction) => transaction.ref === openRef)

  // Changing what is listed goes back to the first page.
  const refine = (setValue) => (value) => {
    setValue(value)
    setPage(1)
  }
  const refund = (refunded) => {
    setTransactions((current) => current.map((transaction) => (transaction.ref === refunded.ref ? { ...transaction, status: 'refunded', refunded: 'Today' } : transaction)))
    setNotice(`${formatMoney(refunded.amount)} refunded to ${refunded.customer.name} for order ${refunded.order}.`)
  }

  return (
    <>
      <PageHeader
        title="Payments"
        actions={
          <>
            <Button variant="outline" to="/admin/reports/transactions">
              Transactions by store
            </Button>
            <Button variant="outline" icon={downloadIcon} onClick={() => downloadCsv('payments.csv', transactionsCsvRows(shown))}>
              Export
            </Button>
            <Button variant="outline" icon={arrowUpRightIcon} href="https://dashboard.paystack.com" target="_blank" rel="noreferrer">
              Open Paystack
            </Button>
          </>
        }
      >
        Every payment from MoMo, Telecel Cash, AT Money and cards, processed by Paystack.
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {paymentStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section className={`${card} flex min-w-0 flex-1 flex-col gap-4 p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h2 className="text-[16px] font-semibold text-[#111]">Payment methods</h2>
            <p className="text-[13px] text-[#6b6b6b]">{methodsSummary}</p>
          </div>
          <div aria-hidden="true" className="flex gap-0.5 overflow-hidden rounded-[6px]">
            {paymentMethods.map((entry) => (
              <span key={entry.id} style={{ flexGrow: entry.share }} className={`h-2.5 basis-0 ${entry.swatch}`} />
            ))}
          </div>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[600px] table-fixed border-collapse">
              <colgroup>
                <col />
                <col className="w-[92px]" />
                <col className="w-[132px]" />
                <col className="w-[72px]" />
                <col className="w-[70px]" />
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={`${methodCell} text-left`}>Method</th>
                  <th scope="col" className={`${methodCell} text-right`}>Payments</th>
                  <th scope="col" className={`${methodCell} text-right`}>Amount</th>
                  <th scope="col" className={`${methodCell} text-right`}>Share</th>
                  <th scope="col" className={`${methodCell} text-right`}>Failed</th>
                </tr>
              </thead>
              <tbody>
                {paymentMethods.map((entry) => (
                  <tr key={entry.id} className="relative border-t border-line text-right text-[14px] text-[#111] transition-colors hover:bg-[#fbfaf9]">
                    <td className="py-[11px] text-left">
                      <div className="flex items-center gap-2.5">
                        <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-[2px] ${entry.swatch}`} />
                        <span aria-hidden="true" className={`shrink-0 rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold ${entry.badgeClass}`}>
                          {entry.badge}
                        </span>
                        <button type="button" onClick={() => refine(setMethod)(entry.id)} aria-label={`${entry.name}: show these transactions`} className={`truncate rounded-[4px] font-medium after:absolute after:inset-0 ${focusRing}`}>
                          {entry.name}
                        </button>
                      </div>
                    </td>
                    <td className="py-[11px]">{entry.payments.toLocaleString('en-GB')}</td>
                    <td className="py-[11px] font-semibold">{formatGhs(entry.amount)}</td>
                    <td className="py-[11px]">{entry.share}%</td>
                    <td className={`py-[11px] ${entry.failed >= highFailureRate ? 'text-[#b42318]' : ''}`}>{entry.failed.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className={`${card} flex shrink-0 flex-col gap-[14px] p-6 lg:w-[340px]`}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold text-[#111]">
              <Link to="/admin/payments/payouts" className={`rounded-[4px] hover:underline ${focusRing}`}>
                Payouts
              </Link>
            </h2>
            <p className="text-[12px] text-[#6b6b6b]">{payoutsSummary.schedule}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-[13px] text-[#4a4a4a]">{payoutsSummary.next.when}</p>
            <p className="text-[26px] font-semibold text-[#111]">{formatMoney(payoutsSummary.next.amount)}</p>
            <p className="text-[12px] text-[#6b6b6b]">{payoutsSummary.next.detail}</p>
          </div>
          <ul className="flex flex-col gap-[14px] border-t border-line pt-[14px]">
            {payoutsSummary.recent.map((payout) => (
              <li key={payout.date} className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-[#111]">{formatMoney(payout.amount)}</span>
                  <span className="text-[12px] text-[#6b6b6b]">{payout.date}</span>
                </div>
                <span className="text-[12px] font-medium text-[#027a48]">{payout.status}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3 text-[13px]">
            <span className="text-[#4a4a4a]">Fees this month</span>
            <span className="font-medium text-[#111]">{formatMoney(payoutsSummary.fees)}</span>
          </div>
          <Button variant="secondary" to="/admin/payments/payouts" className="w-full">
            View payouts
            <img src={arrowRightIcon} alt="" className="shrink-0" />
          </Button>
        </section>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="text-[18px] font-semibold text-[#1f1d1a]">Transactions</h2>
        <div className="min-w-0 flex-1" />
        <SearchInput value={query} onChange={refine(setQuery)} label="Search transactions" placeholder="Search reference, order or phone" className="w-[300px]" />
        <FilterSelect label="Store" value={store} options={storeFilters} onChange={refine(setStore)} />
        <FilterSelect label="Method" value={method} options={methodFilters} onChange={refine(setMethod)} />
        <FilterSelect label="Status" value={status} options={statusFilters} onChange={refine(setStatus)} />
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[1040px]`}>
            <colgroup>
              <col className="w-[144px]" />
              <col className="w-[98px]" />
              <col />
              <col className="w-[164px]" />
              <col className="w-[118px]" />
              <col className="w-[126px]" />
              <col className="w-[180px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className={`${table.headCell} pr-[14px] pl-5`}>Reference</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Order</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Customer</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Method</th>
                <th scope="col" className={`${table.headCell} pr-[14px] text-right`}>Amount</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Date</th>
                <th scope="col" className={`${table.headCell} pr-5`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((transaction) => (
                <tr key={transaction.ref} className={table.row}>
                  <td className={`${table.cell} pr-[14px] pl-5`}>
                    <button type="button" onClick={() => setOpenRef(transaction.ref)} aria-label={`Open payment ${transaction.ref}`} className={`rounded-[4px] whitespace-nowrap after:absolute after:inset-0 ${focusRing}`}>
                      {transaction.ref}
                    </button>
                  </td>
                  <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{transaction.order}</td>
                  <td className="py-[14px] pr-[14px]">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={transaction.customer.initials} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className={table.title}>{transaction.customer.name}</span>
                        <span className={table.sub}>{transaction.customer.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className={`${table.cell} truncate pr-[14px]`}>{transaction.label}</td>
                  <td className={`${table.cell} pr-[14px] text-right whitespace-nowrap`}>{formatMoney(transaction.amount)}</td>
                  <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{transactionDate(transaction)}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={transactionStatuses[transaction.status].tone}>{statusLabel(transaction)}</StatusPill>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="border-b border-[#e7e5e1] px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No transactions match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} pageCount={pageCount} onChange={setPage}>
          {shown.length ? `Showing ${(currentPage - 1) * pageSize + 1}–${(currentPage - 1) * pageSize + rows.length} of ${shown.length} transactions` : 'No transactions to show'}
        </Pagination>
      </div>
      {open && <PaymentDrawer key={open.ref} transaction={open} onClose={() => setOpenRef(null)} onRefund={refund} />}
    </>
  )
}

// The phone design is a different screen (payouts first, no transactions table), not this one reflowed.
function Payments() {
  const desktop = useIsDesktop()
  return desktop ? <DesktopPayments /> : <MobilePayments />
}

export default Payments
