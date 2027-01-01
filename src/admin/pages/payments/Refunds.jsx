import { useMemo } from 'react'
import { Link } from 'react-router'
import downloadIcon from '../../assets/payments/download-thin-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { ledger } from '../../components/payments/ledger'
import { card, focusRing } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { formatMoney, paymentsOf, refundState, refundsCsvRows, refundsOf } from '../../data/payments'
import { useOrders } from '../../session/orders'

function Refunds() {
  const { orders } = useOrders()
  const payments = useMemo(() => paymentsOf(orders), [orders])
  const refunds = refundsOf(payments)

  return (
    <>
      <PageHeader
        title="Refunds"
        actions={
          <Button variant="secondary" icon={downloadIcon} onClick={() => downloadCsv('refunds.csv', refundsCsvRows(payments))}>
            Export
          </Button>
        }
      >
        Every order that had money sent back. Open an order to see who refunded it and why.
      </PageHeader>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${ledger.table} min-w-[900px]`}>
            <colgroup>
              <col />
              <col className="w-[216px]" />
              <col className="w-[176px]" />
              <col className="w-[136px]" />
              <col className="w-[136px]" />
              <col className="w-[160px]" />
            </colgroup>
            <thead>
              <tr className={ledger.headRow}>
                <th scope="col" className={`${ledger.headCell} pr-4 pl-5`}>Order</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Customer</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Method</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Order total</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Refunded</th>
                <th scope="col" className={`${ledger.headCell} pr-5`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {refunds.map((refund) => (
                <tr key={refund.order} className={ledger.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <Link to={`/admin/orders/${refund.order}`} className={`${ledger.strong} rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                        {refund.order}
                      </Link>
                      <span className={ledger.sub}>{refund.when}</span>
                    </div>
                  </td>
                  <td className={`${ledger.cell} truncate pr-4`}>{refund.customer}</td>
                  <td className={`${ledger.cell} truncate pr-4`}>{refund.method}</td>
                  <td className={`${ledger.cell} pr-4 text-right`}>{formatMoney(refund.amount)}</td>
                  <td className={`${ledger.cell} pr-4 text-right text-[#b42318]`}>– {formatMoney(refund.refunded)}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={refundState(refund).tone}>{refundState(refund).label}</StatusPill>
                  </td>
                </tr>
              ))}
              {refunds.length === 0 && (
                <tr>
                  <td colSpan={6} className="border-t border-line px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No refunds yet. Refunds are made from the order’s page.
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

export default Refunds
