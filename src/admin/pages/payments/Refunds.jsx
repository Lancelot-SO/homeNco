import { Link } from 'react-router'
import downloadIcon from '../../assets/payments/download-thin-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { ledger } from '../../components/payments/ledger'
import { card, focusRing } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { formatGhs } from '../../data/orders'
import { refundStatuses, refunds, refundsCsvRows } from '../../data/payments'

function Refunds() {
  return (
    <>
      <PageHeader
        title="Refunds"
        actions={
          <Button variant="secondary" icon={downloadIcon} onClick={() => downloadCsv('refunds.csv', refundsCsvRows)}>
            Export
          </Button>
        }
      >
        Every refund, who approved it and when the money landed.
      </PageHeader>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${ledger.table} min-w-[1070px]`}>
            <colgroup>
              <col />
              <col className="w-[136px]" />
              <col className="w-[196px]" />
              <col className="w-[176px]" />
              <col className="w-[156px]" />
              <col className="w-[126px]" />
              <col className="w-[140px]" />
            </colgroup>
            <thead>
              <tr className={ledger.headRow}>
                <th scope="col" className={`${ledger.headCell} pr-4 pl-5`}>Refund</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Order</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Customer</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Method</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Approved by</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Amount</th>
                <th scope="col" className={`${ledger.headCell} pr-5`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {refunds.map((refund) => (
                <tr key={refund.id} className={ledger.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <span className={ledger.strong}>{refund.id}</span>
                      <span className={ledger.sub}>{refund.date}</span>
                    </div>
                  </td>
                  <td className={`${ledger.cell} pr-4`}>
                    <Link to={`/admin/orders/${refund.order}`} aria-label={`Order ${refund.order}, refund ${refund.id}`} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                      {refund.order}
                    </Link>
                  </td>
                  <td className={`${ledger.cell} truncate pr-4`}>{refund.customer}</td>
                  <td className={`${ledger.cell} truncate pr-4`}>{refund.method}</td>
                  <td className={`${ledger.cell} truncate pr-4`}>{refund.approvedBy}</td>
                  <td className={`${ledger.cell} pr-4 text-right text-[#b42318]`}>– {formatGhs(refund.amount)}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={refundStatuses[refund.status].tone}>{refundStatuses[refund.status].label}</StatusPill>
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

export default Refunds
