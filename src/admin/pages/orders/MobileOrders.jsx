import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../../components/Button'
import StatusPill from '../../components/StatusPill'
import AssignRiderModal from '../../components/orders/AssignRiderModal'
import { focusRing } from '../../components/styles'
import { formatGhs, orderAction, orderStatuses, orderTabs, orderTotal, paymentPill, tabFromQuery } from '../../data/orders'
import { nowLabel } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const pageSize = 10
// The phone opens on what needs doing first; "All" sits at the end of the chips.
const chips = [...orderTabs.filter((tab) => tab.id !== 'all'), orderTabs.find((tab) => tab.id === 'all')]
const chipLabels = { 'out-for-delivery': 'On route' }
const actionLabels = { 'Send reminder': 'Remind' }
const chip = `shrink-0 rounded-[10px] border px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap ${focusRing}`

// "Today, 1:15pm" → "1:15pm"; older orders keep their date.
const shortTime = (placed) => placed.replace(/^Today, /, '')

// An order waiting for its money says so; a new one shows how it was paid; after that, where it has got to.
const cardPill = (order) => (order.payment.status === 'awaiting' ? { label: 'Awaiting payment', tone: 'warning' } : order.status === 'new' ? paymentPill(order) : orderStatuses[order.status])

// The Orders list on a phone: status chips over one card per order, with the same next step as the desktop rows.
function MobileOrders() {
  const { orders, updateOrder } = useOrders()
  const { user } = useAdmin()
  const [params, setParams] = useSearchParams()
  const tab = tabFromQuery(params.get('status'), 'new')
  const [visible, setVisible] = useState(pageSize)
  const [notice, setNotice] = useState('')
  const [assigning, setAssigning] = useState(null)

  const shown = orders.filter(orderTabs.find((entry) => entry.id === tab).matches)
  const assigningOrder = orders.find((order) => order.id === assigning)

  const act = (order, action) => {
    if (action.kind === 'assign') return setAssigning(order.id)
    if (action.status === 'packed') updateOrder(order.id, { status: 'packed', packedAt: nowLabel, activity: [...(order.activity ?? []), { by: user.name, text: 'Marked the order as packed', at: nowLabel }] })
    else if (action.kind === 'status') updateOrder(order.id, { status: action.status })
    return setNotice(action.notice)
  }

  return (
    <>
      <div role="group" aria-label="Order status" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none]">
        {chips.map((entry) => {
          const current = entry.id === tab
          const classes = `${chip} ${current ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111]'}`
          const label = `${chipLabels[entry.id] ?? entry.label} ${orders.filter(entry.matches).length}`
          return entry.to ? (
            <Link key={entry.id} to={entry.to} className={classes}>
              {label}
            </Link>
          ) : (
            <button
              key={entry.id}
              type="button"
              aria-pressed={current}
              onClick={() => {
                setParams({ status: entry.id }, { replace: true })
                setVisible(pageSize)
              }}
              className={classes}
            >
              {label}
            </button>
          )
        })}
      </div>
      <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <ul className="flex flex-col gap-3">
        {shown.slice(0, visible).map((order) => {
          const pill = cardPill(order)
          const action = orderAction(order)
          const label = actionLabels[action.label] ?? action.label
          const button = 'px-3 py-[7px] text-[14px]'
          return (
            <li key={order.id} className="relative flex flex-col gap-2.5 rounded-[16px] border border-line bg-white p-[14px]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Link to={`/admin/orders/${order.id}`} className={`truncate rounded-[4px] text-[14px] font-semibold text-[#111] after:absolute after:inset-0 ${focusRing}`}>
                    {order.id} · {order.customer.name}
                  </Link>
                  <span className="truncate text-[12px] text-[#6b6b6b]">
                    {shortTime(order.placed)} · {order.source === 'WhatsApp' ? 'WhatsApp order' : order.customer.area.split(',')[0]}
                  </span>
                </div>
                <span className="shrink-0 text-[14px] font-semibold text-[#111]">{formatGhs(orderTotal(order))}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <StatusPill tone={pill.tone} className="rounded-[10px]">
                  {pill.label}
                </StatusPill>
                <div className="relative z-10 inline-flex">
                  {action.kind === 'link' ? (
                    <Button variant="secondary" size={null} to={action.to} aria-label={`${action.label}: order ${order.id}`} className={button}>
                      {label}
                    </Button>
                  ) : (
                    <Button variant={action.primary ? 'primary' : 'secondary'} size={null} onClick={() => act(order, action)} aria-label={`${action.label}: order ${order.id}`} className={button}>
                      {label}
                    </Button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p className="rounded-[16px] border border-line bg-white p-[14px] text-center text-[14px] text-[#6b6b6b]">No orders here right now.</p>}
      {shown.length > visible && (
        <Button variant="secondary" size={null} onClick={() => setVisible(visible + pageSize)} className="px-4 py-[13px] text-[14px]">
          Show more orders
        </Button>
      )}
      {assigningOrder && (
        <AssignRiderModal
          orders={[assigningOrder]}
          onClose={() => setAssigning(null)}
          onAssigned={(rider) => {
            setNotice(`${assigningOrder.id} out for delivery with ${rider.name}.`)
            setAssigning(null)
          }}
        />
      )}
    </>
  )
}

export default MobileOrders
