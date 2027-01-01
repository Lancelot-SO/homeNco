import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import PageHeader from '../../components/PageHeader'
import Button from '../../components/Button'
import StatusPill from '../../components/StatusPill'
import { ledger } from '../../components/payments/ledger'
import StatCard from '../../components/payments/StatCard'
import { card, focusRing } from '../../components/styles'
import { formatMoney, paymentsOf, reminderText, unpaidOf, unpaidStats } from '../../data/payments'
import { openWhatsApp } from '../../data/whatsapp'
import { useOrders } from '../../session/orders'

function FailedPayments() {
  const { orders } = useOrders()
  const payments = useMemo(() => paymentsOf(orders), [orders])
  const unpaid = unpaidOf(payments)
  // Orders whose reminder was opened in WhatsApp since this screen was opened.
  const [reminded, setReminded] = useState([])
  const [notice, setNotice] = useState('')

  const remind = (payment) => {
    if (!openWhatsApp(payment.phone, reminderText(payment))) return setNotice(`${payment.customer} has no phone number to message.`)
    setReminded((current) => [...current, payment.order])
    setNotice(`WhatsApp opened with a payment reminder for ${payment.customer}. Press send there.`)
  }

  return (
    <>
      <PageHeader title="Failed payments">Orders that have not been paid for. Most are settled with one reminder.</PageHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        {unpaidStats(payments).map((stat) => (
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
                <th scope="col" className={`${ledger.headCell} pr-4`}>Payment</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Amount</th>
                <th scope="col" className={`${ledger.headCell} pr-5`}>
                  <span className="sr-only">Reminder</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {unpaid.map((payment) => (
                <tr key={payment.order} className={ledger.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <Link to={`/admin/orders/${payment.order}`} className={`${ledger.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {payment.order}
                      </Link>
                      <span className={ledger.sub}>{payment.when}</span>
                    </div>
                  </td>
                  <td className="py-[14px] pr-4">
                    <div className="flex flex-col gap-0.5">
                      <span className="truncate text-[14px] text-[#111]">{payment.customer}</span>
                      <span className={ledger.sub}>{payment.phone}</span>
                    </div>
                  </td>
                  <td className={`${ledger.cell} truncate pr-4`}>{payment.method}</td>
                  <td className="py-[14px] pr-4">
                    <StatusPill tone={payment.status === 'failed' ? 'danger' : 'warning'}>{payment.status === 'failed' ? 'Failed' : 'Not paid yet'}</StatusPill>
                  </td>
                  <td className={`${ledger.cell} pr-4 text-right`}>{formatMoney(payment.amount)}</td>
                  <td className="py-[14px] pr-5">
                    <div className="relative z-10 inline-flex">
                      <Button variant="secondary" size={null} className="px-3 py-[7px] text-[13px]" onClick={() => remind(payment)} aria-label={`Send reminder to ${payment.customer} for order ${payment.order}`}>
                        {reminded.includes(payment.order) ? 'Remind again' : 'Send reminder'}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {unpaid.length === 0 && (
                <tr>
                  <td colSpan={6} className="border-t border-line px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    Every order has been paid for.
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

export default FailedPayments
