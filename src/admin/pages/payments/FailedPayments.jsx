import { useState } from 'react'
import { Link } from 'react-router'
import chatIcon from '../../assets/payments/chat-white-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { ledger } from '../../components/payments/ledger'
import StatCard from '../../components/payments/StatCard'
import { card, focusRing } from '../../components/styles'
import { formatGhs } from '../../data/orders'
import { failedStats, seedFailedPayments } from '../../data/payments'

const waiting = (payment) => !payment.recovered && !payment.reminded

function FailedPayments() {
  const [payments, setPayments] = useState(seedFailedPayments)
  const [notice, setNotice] = useState('')

  const remind = (orders, message) => {
    setPayments((current) => current.map((payment) => (orders.includes(payment.order) ? { ...payment, reminded: 'just now' } : payment)))
    setNotice(message)
  }
  const remindAll = () => {
    const due = payments.filter(waiting)
    if (due.length === 0) return setNotice('Everyone on this list has already been reminded.')
    remind(
      due.map((payment) => payment.order),
      `Payment reminders sent to ${due.length} customer${due.length === 1 ? '' : 's'} on WhatsApp.`,
    )
  }

  return (
    <>
      <PageHeader
        title="Failed payments"
        actions={
          <Button icon={chatIcon} onClick={remindAll}>
            Send all reminders
          </Button>
        }
      >
        Customers who tried to pay but didn’t finish. Most recover with one reminder.
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        {failedStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} layout="stacked" />
        ))}
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className={`${card} overflow-hidden`}>
        {/* `relative` keeps the visually hidden column heading inside the scrolling area, so it cannot widen the page. */}
        <div className="relative overflow-x-auto">
          <table className={`${ledger.table} min-w-[1070px]`}>
            <colgroup>
              <col />
              <col className="w-[216px]" />
              <col className="w-[166px]" />
              <col className="w-[236px]" />
              <col className="w-[126px]" />
              <col className="w-[170px]" />
            </colgroup>
            <thead>
              <tr className={ledger.headRow}>
                <th scope="col" className={`${ledger.headCell} pr-4 pl-5`}>Order</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Customer</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Method</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Reason</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Amount</th>
                <th scope="col" className={`${ledger.headCell} pr-5`}>
                  <span className="sr-only">Reminder</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.order} className={ledger.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <Link to={`/admin/orders/${payment.order}`} className={`${ledger.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {payment.order}
                      </Link>
                      <span className={ledger.sub}>{payment.date}</span>
                    </div>
                  </td>
                  <td className="py-[14px] pr-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="truncate text-[14px] text-[#111]">{payment.customer.name}</span>
                      <span className={ledger.sub}>{payment.customer.phone}</span>
                    </div>
                  </td>
                  <td className={`${ledger.cell} pr-4`}>{payment.method}</td>
                  <td className={`${ledger.cell} pr-4`}>{payment.reason}</td>
                  <td className={`${ledger.cell} pr-4 text-right`}>{formatGhs(payment.amount)}</td>
                  <td className="py-[14px] pr-5">
                    {payment.recovered ? (
                      <StatusPill tone="success">Recovered</StatusPill>
                    ) : payment.reminded ? (
                      <span className="inline-flex rounded-[10px] border border-line bg-white px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap text-[#111]">Reminded {payment.reminded}</span>
                    ) : (
                      <div className="relative z-10 inline-flex">
                        <Button
                          variant="secondary"
                          size={null}
                          className="px-3 py-[7px] text-[13px]"
                          onClick={() => remind([payment.order], `Payment reminder sent to ${payment.customer.name} on WhatsApp.`)}
                          aria-label={`Send reminder to ${payment.customer.name} for order ${payment.order}`}
                        >
                          Send reminder
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

export default FailedPayments
