import { useMemo } from 'react'
import { Link } from 'react-router'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { focusRing } from '../../components/styles'
import { formatMoney, paymentsOf, paymentsOverview, refundsOf, statusLabel, transactionStatuses, unpaidOf } from '../../data/payments'
import { useOrders } from '../../session/orders'

const tile = 'rounded-[16px] border border-line bg-white'

// Phone layout of Payments ("Money" in the tab bar): what came in, what is still owed and the latest payments.
function MobilePayments() {
  const { orders } = useOrders()
  const payments = useMemo(() => paymentsOf(orders), [orders])
  const [received] = paymentsOverview(payments).stats
  const tiles = [
    { label: 'Waiting for payment', value: unpaidOf(payments).length, to: '/admin/payments/failed' },
    { label: 'Refunds', value: refundsOf(payments).length, to: '/admin/payments/refunds' },
  ]

  return (
    <>
      <PageHeader title="Payments" mobileTitle="Money" mobileSubtitle="From your orders" />
      <div className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white p-[18px]">
        <span className="text-[13px] font-medium text-[#4a4a4a]">{received.label}</span>
        <span className="text-[30px] font-semibold text-[#111]">{received.value}</span>
        <span className="text-[12px] font-medium text-[#4a4a4a]">{received.note}</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {tiles.map((entry) => (
          <Link key={entry.label} to={entry.to} className={`${tile} flex min-w-0 flex-col gap-1 p-[14px] ${focusRing}`}>
            <span className="truncate text-[18px] font-semibold text-[#111]">{entry.value}</span>
            <span className="truncate text-[12px] font-medium text-[#4a4a4a]">{entry.label}</span>
          </Link>
        ))}
      </div>
      <section className={`${tile} flex flex-col gap-3 p-4`}>
        <h2 className="text-[15px] font-semibold text-[#111]">Latest payments</h2>
        {payments.length === 0 && <p className="text-[13px] text-[#6b6b6b]">No orders yet.</p>}
        <ul className="flex flex-col gap-3">
          {payments.slice(0, 6).map((payment) => (
            <li key={payment.order}>
              <Link to={`/admin/orders/${payment.order}`} className={`flex items-center gap-2.5 rounded-[8px] py-1 ${focusRing}`}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-[#111]">{formatMoney(payment.amount)}</span>
                  <span className="truncate text-[12px] text-[#6b6b6b]">
                    {payment.order} · {payment.when}
                  </span>
                </div>
                <StatusPill tone={transactionStatuses[payment.status].tone} className="rounded-[10px]">
                  {statusLabel(payment)}
                </StatusPill>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default MobilePayments
