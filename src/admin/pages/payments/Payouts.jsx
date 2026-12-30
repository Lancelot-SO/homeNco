import cardIcon from '../../assets/payments/card-16.svg'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { ledger } from '../../components/payments/ledger'
import StatCard from '../../components/payments/StatCard'
import { card } from '../../components/styles'
import { formatMoney, payoutStats, payoutStatuses, payouts } from '../../data/payments'

function Payouts() {
  return (
    <>
      <PageHeader
        title="Payouts"
        actions={
          <Button variant="secondary" icon={cardIcon} to="/admin/settings">
            Change bank account
          </Button>
        }
      >
        Money Paystack sends to your bank. Settles every weekday, T+1.
      </PageHeader>
      <div className="grid gap-4 lg:grid-cols-3">
        {payoutStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} layout="stacked" />
        ))}
      </div>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${ledger.table} min-w-[860px]`}>
            <colgroup>
              <col />
              <col className="w-[166px]" />
              <col className="w-[106px]" />
              <col className="w-[136px]" />
              <col className="w-[156px]" />
              <col className="w-[140px]" />
            </colgroup>
            <thead>
              <tr className={ledger.headRow}>
                <th scope="col" className={`${ledger.headCell} pr-4 pl-5`}>Payout</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Date</th>
                <th scope="col" className={`${ledger.headCell} pr-4`}>Orders</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Fees</th>
                <th scope="col" className={`${ledger.headCell} pr-4 text-right`}>Amount</th>
                <th scope="col" className={`${ledger.headCell} pr-5`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((payout) => (
                <tr key={payout.id} className={ledger.row}>
                  <td className="py-[14px] pr-4 pl-5">
                    <div className="flex flex-col gap-0.5">
                      <span className={ledger.strong}>{payout.id}</span>
                      <span className={ledger.sub}>{payout.account}</span>
                    </div>
                  </td>
                  <td className={`${ledger.cell} pr-4`}>{payout.date}</td>
                  <td className={`${ledger.cell} pr-4`}>{payout.orders}</td>
                  <td className={`${ledger.cell} pr-4 text-right`}>{formatMoney(payout.fees)}</td>
                  <td className={`${ledger.cell} pr-4 text-right`}>{formatMoney(payout.amount)}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={payoutStatuses[payout.status].tone}>{payoutStatuses[payout.status].label}</StatusPill>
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

export default Payouts
