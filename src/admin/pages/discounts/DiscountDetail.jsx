import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import { useDiscounts } from '../../components/discounts/discounts'
import { card, focusRing } from '../../components/styles'
import { discountDetail, discountStatus } from '../../data/discounts'
import { formatGhs } from '../../data/orders'
import { useOrders } from '../../session/orders'
import DiscountMissing from './DiscountMissing'

// Height of the tallest bar; the others scale against it.
const barHeight = 160
const headCell = 'py-3 text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'
const cell = 'py-[14px] text-[14px] whitespace-nowrap text-[#111]'

function DiscountDetail() {
  const { code } = useParams()
  const { getDiscount, updateDiscount } = useDiscounts()
  const { orders } = useOrders()
  const [notice, setNotice] = useState('')
  const discount = getDiscount(code)
  if (!discount) return <DiscountMissing code={code} />

  const status = discountStatus(discount)
  const { note, stats, weeks, uses } = discountDetail(discount, orders)
  const highest = Math.max(...weeks.map((week) => week.uses))
  const pause = () => {
    updateDiscount(discount.code, { on: !discount.on })
    setNotice(discount.on ? `${discount.code} is paused: customers cannot use it until you resume it.` : `${discount.code} is on again.`)
  }

  return (
    <>
      <PageHeader
        title={discount.code}
        actions={
          <>
            {/* Nothing to pause once a discount has ended or run out. */}
            {status.state !== 'expired' && (
              <Button variant="secondary" onClick={pause}>
                {discount.on ? 'Pause' : 'Resume'}
              </Button>
            )}
            <Button to={`/admin/discounts/${discount.code}/edit`}>Edit</Button>
          </>
        }
      >
        {note}
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-wrap items-stretch gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-1.5 p-5 whitespace-nowrap`}>
            <p className="text-[13px] font-medium text-[#4a4a4a]">{stat.label}</p>
            <p className="text-[26px] font-semibold text-[#111]">{stat.value}</p>
            {stat.note && <p className={`text-[12px] font-medium ${stat.tone === 'success' ? 'text-[#027a48]' : 'text-[#6b6b6b]'}`}>{stat.note}</p>}
          </div>
        ))}
      </div>
      <section aria-labelledby="admin-discount-weeks" className={`${card} flex flex-col gap-4 p-6`}>
        <h2 id="admin-discount-weeks" className="text-[16px] font-semibold text-[#111]">
          Uses per week
        </h2>
        {highest > 0 ? (
          <ul className="flex items-end gap-2.5">
            {weeks.map((week, index) => (
              <li key={week.label} title={`${week.uses} uses`} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                <span aria-hidden="true" style={{ height: Math.max(2, (week.uses / highest) * barHeight) }} className={`w-full rounded-[6px] ${index === weeks.length - 1 ? 'bg-brand' : 'bg-[#d9d9d9]'}`} />
                <span className="text-[11px] whitespace-nowrap text-[#6b6b6b]">
                  <span className="sr-only">Week of </span>
                  {week.label}
                  <span className="sr-only">: {week.uses} uses</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-6 text-center text-[14px] text-[#5b5853]">No one has used this code yet.</p>
        )}
      </section>
      <div className={`${card} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] table-fixed border-collapse">
            <caption className="sr-only">Latest orders that used {discount.code}</caption>
            <colgroup>
              <col />
              <col />
              <col className="w-[156px]" />
              <col className="w-[146px]" />
              <col className="w-[140px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${headCell} pr-4 pl-5 text-left`}>Order</th>
                <th scope="col" className={`${headCell} pr-4 text-left`}>Customer</th>
                <th scope="col" className={`${headCell} pr-4 text-left`}>Date</th>
                <th scope="col" className={`${headCell} pr-4 text-right`}>Order total</th>
                <th scope="col" className={`${headCell} pr-5 text-right`}>Discount</th>
              </tr>
            </thead>
            <tbody>
              {uses.map((use) => (
                <tr key={use.order} className="relative border-t border-line transition-colors hover:bg-[#fbfaf9]">
                  <td className={`${cell} pr-4 pl-5 font-semibold`}>
                    <Link to={`/admin/orders/${use.order}`} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                      {use.order}
                    </Link>
                  </td>
                  <td className={`${cell} truncate pr-4`}>{use.customer}</td>
                  <td className={`${cell} pr-4`}>{use.date}</td>
                  <td className={`${cell} pr-4 text-right`}>{formatGhs(use.total)}</td>
                  <td className={`${cell} pr-5 text-right`}>– GHS {use.discount.toLocaleString('en-GB', { minimumFractionDigits: Number.isInteger(use.discount) ? 0 : 2, maximumFractionDigits: 2 })}</td>
                </tr>
              ))}
              {uses.length === 0 && (
                <tr>
                  <td colSpan={5} className="border-t border-line px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No orders have used this code yet.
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

export default DiscountDetail
