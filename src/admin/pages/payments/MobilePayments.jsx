import { Link } from 'react-router'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { focusRing } from '../../components/styles'
import { bankAccount, formatMoney, mobileMoneyTiles, payoutStatuses, payouts } from '../../data/payments'

const tile = 'rounded-[16px] border border-line bg-white'

// Phone layout of Payments ("Money" in the tab bar): the next payout, two figures and the latest bank payouts.
function MobilePayments() {
  const next = payouts.find((payout) => payout.status === 'scheduled')
  const recent = payouts.filter((payout) => payout.status !== 'scheduled' && payout.account === bankAccount)

  return (
    <>
      <PageHeader title="Payments" mobileTitle="Money" mobileSubtitle={`Paystack · ${bankAccount}`} />
      <Link to="/admin/payments/payouts" className={`flex flex-col gap-1.5 rounded-[18px] border border-line bg-white p-[18px] ${focusRing}`}>
        <span className="text-[13px] font-medium text-[#4a4a4a]">Next payout · {next.date}</span>
        <span className="text-[30px] font-semibold text-[#111]">{formatMoney(next.amount)}</span>
        <span className="text-[12px] font-medium text-[#4a4a4a]">
          {next.orders} orders · fees {formatMoney(next.fees)}
        </span>
      </Link>
      <div className="grid grid-cols-2 gap-2.5">
        {mobileMoneyTiles.map((entry) => (
          <Link key={entry.label} to={entry.to} className={`${tile} flex min-w-0 flex-col gap-1 p-[14px] ${focusRing}`}>
            <span className="truncate text-[18px] font-semibold text-[#111]">{entry.value}</span>
            <span className="truncate text-[12px] font-medium text-[#4a4a4a]">{entry.label}</span>
          </Link>
        ))}
      </div>
      <section className={`${tile} flex flex-col gap-3 p-4`}>
        <h2 className="text-[15px] font-semibold text-[#111]">
          <Link to="/admin/payments/payouts" className={`rounded-[4px] ${focusRing}`}>
            Recent payouts
          </Link>
        </h2>
        <ul className="flex flex-col gap-3">
          {recent.map((payout) => (
            <li key={payout.id} className="flex items-center gap-2.5 py-1">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[14px] font-semibold text-[#111]">{formatMoney(payout.amount)}</span>
                <span className="text-[12px] text-[#6b6b6b]">{payout.date}</span>
              </div>
              <StatusPill tone={payoutStatuses[payout.status].tone} className="rounded-[10px]">
                {payoutStatuses[payout.status].label}
              </StatusPill>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default MobilePayments
