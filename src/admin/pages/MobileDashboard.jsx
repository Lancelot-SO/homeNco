import { Link } from 'react-router'
import cartIcon from '../assets/mobile/cart-16.svg'
import chevronRight from '../assets/mobile/chevron-right-16.svg'
import returnsIcon from '../assets/mobile/returns-16.svg'
import truckIcon from '../assets/mobile/truck-16.svg'
import walletIcon from '../assets/mobile/wallet-16.svg'
import PageHeader from '../components/PageHeader'
import StatusPill from '../components/StatusPill'
import { buttonVariants, focusRing } from '../components/styles'
import { formatGhs, orderAction, orderStatuses, orderTotal, paymentPill } from '../data/orders'
import { useAdmin } from '../session/admin'
import { useOrders } from '../session/orders'

const tile = 'rounded-[16px] border border-line bg-white'

const hour = new Date().getHours()

// "Today, 1:15pm" → "1:15pm"; older orders keep their date.
const shortTime = (placed) => placed.replace(/^Today, /, '')
const itemsLine = ({ items }) => (items.length > 1 ? `${items.length} items` : items[0].name)

function OrderCard({ order }) {
  const paid = paymentPill(order)
  const status = orderStatuses[order.status]
  // New orders still show how they were paid; after that the card shows where the order has got to.
  const pill = order.status === 'new' ? paid : status
  const action = orderAction(order)
  return (
    <li className={`relative flex flex-col gap-2.5 p-[14px] ${tile}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <Link to={`/admin/orders/${order.id}`} className={`truncate rounded-[4px] text-[14px] font-semibold text-[#111] after:absolute after:inset-0 ${focusRing}`}>
            {order.id} · {order.customer.name}
          </Link>
          <span className="truncate text-[12px] text-[#6b6b6b]">
            {shortTime(order.placed)} · {itemsLine(order)}
          </span>
        </div>
        <span className="shrink-0 text-[14px] font-semibold text-[#111]">{formatGhs(orderTotal(order))}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <StatusPill tone={pill.tone} className="rounded-[10px]">
          {pill.label}
        </StatusPill>
        {/* On a phone the action opens the order, where it is carried out. */}
        <span aria-hidden="true" className={`${order.status === 'new' ? buttonVariants.primary : buttonVariants.secondary} px-3 py-[7px] text-[14px]`}>
          {action.label}
        </span>
      </div>
    </li>
  )
}

// The dashboard on a phone: today's sales, what needs doing, and the newest orders.
function MobileDashboard({ figures }) {
  const { orders: all } = useOrders()
  const { storeId } = useAdmin()
  const orders = all.filter((order) => order.store === storeId)
  const count = (label) => figures.todos.find((todo) => todo.label === label).count
  const counts = [
    { label: 'To accept', value: count('New orders to accept'), to: '/admin/orders?status=new' },
    { label: 'To pack', value: count('Orders to pack'), to: '/admin/orders?status=to-pack' },
    { label: 'Low stock', value: figures.lowStock, to: '/admin/inventory', tone: figures.lowStock ? 'text-[#b42318]' : undefined },
  ]
  const todos = [
    { label: 'New orders to accept', count: count('New orders to accept'), icon: cartIcon, to: '/admin/orders?status=new' },
    { label: 'Out for delivery', count: count('Out for delivery'), icon: truckIcon, to: '/admin/orders?status=out-for-delivery' },
    { label: 'Return requests', count: figures.openReturns, icon: returnsIcon, to: '/admin/orders/returns' },
    { label: 'Failed payments', count: figures.failedPayments, icon: walletIcon, to: '/admin/payments' },
  ]
  return (
    <>
      <PageHeader title={hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'} />
      <section className="flex flex-col gap-1.5 rounded-[18px] border border-line bg-white p-[18px]">
        <h2 className="text-[13px] font-medium text-[#4a4a4a]">Sales today</h2>
        <p className="text-[32px] font-semibold text-[#111]">{formatGhs(figures.today.sales)}</p>
        <p className={`text-[12px] font-medium ${figures.today.note.tone === 'success' ? 'text-[#027a48]' : figures.today.note.tone === 'danger' ? 'text-[#a80000]' : 'text-[#6b6b6b]'}`}>
          {figures.today.note.note} · {figures.today.orders} order{figures.today.orders === 1 ? '' : 's'}
        </p>
      </section>
      <ul className="flex gap-2.5">
        {counts.map((count) => (
          <li key={count.label} className="min-w-0 flex-1">
            <Link to={count.to} className={`flex flex-col gap-1 p-[14px] ${tile} ${focusRing}`}>
              <span className={`text-[22px] font-semibold ${count.tone ?? 'text-[#111]'}`}>{count.value}</span>
              <span className="text-[12px] font-medium text-[#4a4a4a]">{count.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <section className={`flex flex-col gap-3 p-4 ${tile}`}>
        <h2 className="text-[15px] font-semibold text-[#111]">To do today</h2>
        <ul className="flex flex-col gap-3">
          {todos.map((todo) => (
            <li key={todo.label}>
              <Link to={todo.to} className={`flex items-center gap-2.5 rounded-[8px] py-1.5 ${focusRing}`}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f5f5f5]">
                  <img src={todo.icon} alt="" />
                </span>
                <span className="min-w-0 flex-1 text-[14px] font-medium text-[#111]">{todo.label}</span>
                <span className="shrink-0 text-[14px] font-semibold text-[#111]">{todo.count}</span>
                <img src={chevronRight} alt="" className="shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className={`flex flex-col gap-3 p-4 ${tile}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-semibold text-[#111]">Latest orders</h2>
          <Link to="/admin/orders" className={`rounded-[4px] text-[13px] font-semibold text-[#111] ${focusRing}`}>
            See all
          </Link>
        </div>
        <ul className="flex flex-col gap-3">
          {orders.slice(0, 2).map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      </section>
    </>
  )
}

export default MobileDashboard
