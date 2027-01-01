import { useState } from 'react'
import { Link } from 'react-router'
import chevronRight from '../assets/icons/chevron-right-14.svg'
import downloadIcon from '../assets/icons/download-16.svg'
import plusIcon from '../assets/icons/plus-white-16.svg'
import Button from '../components/Button'
import PageHeader from '../components/PageHeader'
import RowMenu from '../components/RowMenu'
import StatusPill from '../components/StatusPill'
import { card, focusRing } from '../components/styles'
import { useIsDesktop } from '../components/useIsDesktop'
import { downloadCsv } from '../data/csv'
import { useDashboard } from '../components/useDashboard'
import { dashboardReportRows, formatShort, today } from '../data/dashboard'
import { useAdmin } from '../session/admin'
import MobileDashboard from './MobileDashboard'

const noteTones = { success: 'text-[#027a48]', danger: 'text-[#a80000]', neutral: 'text-[#6b6b6b]' }
// Height of the tallest bar; the others scale against it.
const barHeight = 187

function StatCard({ stat }) {
  return (
    <div className={`${card} flex min-w-0 flex-1 basis-[220px] flex-col gap-[14px] px-5 py-[18px]`}>
      <p className="text-[14px] font-medium text-[#4a4a4a]">
        {stat.to ? (
          <Link to={stat.to} className={`rounded-[4px] hover:underline ${focusRing}`}>
            {stat.label}
          </Link>
        ) : (
          stat.label
        )}
      </p>
      <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 whitespace-nowrap">
        <span className="text-[30px] font-semibold text-[#111]">{stat.value}</span>
        <span className={`text-[12px] font-medium ${noteTones[stat.tone]}`}>{stat.note}</span>
      </p>
    </div>
  )
}

function Revenue({ revenue }) {
  const [period, setPeriod] = useState('7d')
  const { total, change, bars } = revenue[period]
  // 1 when nothing has sold, so the empty bars have a height to scale against.
  const highest = Math.max(1, ...bars.map((bar) => bar.value))

  return (
    <section aria-labelledby="admin-revenue-title" className={`${card} flex min-w-0 flex-1 basis-[520px] flex-col gap-4 px-6 py-[22px]`}>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="admin-revenue-title" className="text-[18px] font-semibold text-[#1f1d1a]">
            Revenue
          </h2>
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="text-[26px] font-semibold text-[#1f1d1a]">{total}</span>
            <span className="text-[12px] font-medium text-[#027a48]">{change}</span>
          </p>
        </div>
        <div role="group" aria-label="Revenue period" className="flex gap-0.5 rounded-[10px] bg-[#f6f5f3] p-1">
          {Object.entries(revenue).map(([id, option]) => {
            const active = id === period
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setPeriod(id)}
                className={`rounded-[10px] px-3 py-1.5 text-[12px] whitespace-nowrap ${focusRing} ${active ? 'bg-white font-semibold text-[#1f1d1a]' : 'font-medium text-[#5b5853] hover:text-[#1f1d1a]'}`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>
      <ul className={`flex flex-1 items-end pt-2 ${bars.length > 7 ? 'gap-2' : 'gap-5'}`}>
        {bars.map((bar, index) => {
          const current = index === bars.length - 1
          return (
            <li key={bar.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <span className={`text-[11px] font-semibold whitespace-nowrap ${current ? 'text-[#1f1d1a]' : 'text-[#7a7772]'} ${bars.length > 7 ? 'max-xl:sr-only' : ''}`}>{formatShort(bar.value)}</span>
              <span aria-hidden="true" style={{ height: Math.max(2, Math.round((bar.value / highest) * barHeight)) }} className={`w-full rounded-[10px] ${current ? 'bg-brand' : 'bg-[#e0e0e0]'}`} />
              <span className={`max-w-full truncate text-[12px] ${current ? 'font-semibold text-[#1f1d1a]' : 'font-medium text-[#5b5853]'}`}>{bar.label}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Todos({ todos }) {
  return (
    <section aria-labelledby="admin-todo-title" className={`${card} flex w-full flex-col gap-1 px-6 py-[22px] xl:w-[340px] xl:shrink-0`}>
      <h2 id="admin-todo-title" className="pb-2 text-[18px] font-semibold text-[#1f1d1a]">
        To do today
      </h2>
      <ul className="flex flex-col gap-1">
        {todos.map((todo) => (
          <li key={todo.label} className="border-b border-[#e7e5e1]">
            <Link to={todo.to} className={`flex items-center gap-3 py-3 ${focusRing}`}>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5]">
                <img src={todo.icon} alt="" />
              </span>
              <span className="min-w-0 flex-1 text-[14px] font-medium text-[#1f1d1a]">{todo.label}</span>
              <span className="text-[16px] font-semibold text-[#1f1d1a]">{todo.count}</span>
              <img src={chevronRight} alt="" className="shrink-0" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

const headCell = 'text-left text-[12px] font-semibold whitespace-nowrap text-[#7a7772]'
const cell = 'text-[14px] whitespace-nowrap text-[#1f1d1a]'

function RecentOrders({ recentOrders }) {
  return (
    <section aria-labelledby="admin-recent-orders-title" className={`${card} flex flex-col gap-3 overflow-hidden pt-[22px] pb-1`}>
      <div className="flex items-center gap-3 px-6 font-semibold text-[#1f1d1a]">
        <h2 id="admin-recent-orders-title" className="min-w-0 flex-1 text-[18px]">
          Recent orders
        </h2>
        <Link to="/admin/orders" className={`rounded-[4px] text-[13px] whitespace-nowrap hover:underline ${focusRing}`}>
          View all orders →
        </Link>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[980px] table-fixed border-collapse">
          <colgroup>
            <col className="w-[156px]" />
            <col className="w-[236px]" />
            <col />
            <col className="w-[126px]" />
            <col className="w-[166px]" />
            <col className="w-[156px]" />
            <col className="w-[68px]" />
          </colgroup>
          <thead>
            <tr className="border-b border-[#e7e5e1] bg-[#f6f5f3]">
              <th scope="col" className={`${headCell} py-3 pr-4 pl-5`}>Order</th>
              <th scope="col" className={`${headCell} py-3 pr-4`}>Customer</th>
              <th scope="col" className={`${headCell} py-3 pr-4`}>Items</th>
              <th scope="col" className={`${headCell} py-3 pr-4 text-right`}>Total</th>
              <th scope="col" className={`${headCell} py-3 pr-4`}>Payment</th>
              <th scope="col" className={`${headCell} py-3 pr-4`}>Status</th>
              <th scope="col" className="py-3 pr-5">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((order) => (
              // The order number's link covers the whole row; the menu button sits above it.
              <tr key={order.id} className="relative border-b border-[#e7e5e1] transition-colors hover:bg-[#fbfaf9]">
                <td className={`${cell} py-[14px] pr-4 pl-5`}>
                  <Link to={`/admin/orders/${order.id}`} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                    {order.id}
                  </Link>
                </td>
                <td className="py-[14px] pr-4">
                  <div className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[12px] font-bold text-[#111]">
                      {order.initials}
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[14px] font-medium text-[#1f1d1a]">{order.customer}</span>
                      <span className="truncate text-[12px] text-[#7a7772]">{order.place}</span>
                    </div>
                  </div>
                </td>
                <td className={`${cell} truncate py-[14px] pr-4`}>{order.items}</td>
                <td className={`${cell} py-[14px] pr-4 text-right`}>{order.total}</td>
                <td className={`${cell} py-[14px] pr-4`}>{order.payment}</td>
                <td className="py-[14px] pr-4">
                  <StatusPill tone={order.tone}>{order.status}</StatusPill>
                </td>
                <td className="py-[14px] pr-5">
                  <RowMenu
                    label={`More actions for order ${order.id}`}
                    items={[
                      { label: 'View order', to: `/admin/orders/${order.id}` },
                      { label: 'Print packing slip', to: `/admin/orders/${order.id}/packing-slip` },
                    ]}
                  />
                </td>
              </tr>
            ))}
            {recentOrders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Dashboard() {
  const { store } = useAdmin()
  const desktop = useIsDesktop()
  const figures = useDashboard()
  if (!desktop) return <MobileDashboard figures={figures} />
  const { stats, revenue, todos, recentOrders } = figures
  const downloadReport = () => downloadCsv(`${store.id}-report-${new Date().toISOString().slice(0, 10)}.csv`, dashboardReportRows(figures, store.name))

  return (
    <>
      <PageHeader
        title={today.long}
        actions={
          <>
            <Button variant="outline" icon={downloadIcon} onClick={downloadReport}>
              Download report
            </Button>
            <Button icon={plusIcon} to="/admin/products/new">
              Add product
            </Button>
          </>
        }
      >
        Here’s how {store.name} is doing today.
      </PageHeader>
      <div className="flex flex-wrap gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      <div className="flex flex-wrap items-stretch gap-4">
        <Revenue revenue={revenue} />
        <Todos todos={todos} />
      </div>
      <RecentOrders recentOrders={recentOrders} />
    </>
  )
}

export default Dashboard
