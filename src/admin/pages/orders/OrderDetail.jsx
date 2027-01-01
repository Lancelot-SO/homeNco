import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import chevronDown from '../../assets/icons/chevron-down-14.svg'
import downloadIcon from '../../assets/icons/download-16.svg'
import arrowLeft from '../../assets/orders/arrow-left-14.svg'
import chatIcon from '../../assets/orders/chat-16.svg'
import stepCurrent from '../../assets/orders/step-current-16.svg'
import stepDone from '../../assets/orders/step-done-16.svg'
import stepTodo from '../../assets/orders/step-todo-16.svg'
import truckInk from '../../assets/orders/truck-ink-16.svg'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import Field from '../../components/Field'
import StatusPill from '../../components/StatusPill'
import Tabs from '../../components/Tabs'
import TextAreaField from '../../components/TextAreaField'
import DetailHeader from '../../components/orders/DetailHeader'
import ProductThumb from '../../components/orders/ProductThumb'
import OrderDialogs from '../../components/orders/OrderDialogs'
import { useOrderActions } from '../../components/orders/useOrderActions'
import { focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { useIsDesktop } from '../../components/useIsDesktop'
import { customerPath, formatGhs, formatGhsExact, itemsLabel, orderDelivery, orderStatuses, orderSummary, paymentMethodLabel, paymentPill, paymentReference, placedOn } from '../../data/orders'
import { nowLabel, orderActivity, orderMessages, orderTimeline, progressSteps } from '../../data/ordersDetail'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'
import MobileOrderDetail from './MobileOrderDetail'
import OrderNotFound from './OrderNotFound'

const panel = 'flex flex-col gap-3 rounded-[18px] border border-[#e7e5e1] bg-white px-5 py-[18px]'
const panelLink = `shrink-0 rounded-[4px] text-[13px] font-semibold whitespace-nowrap text-[#5b5853] hover:text-[#1f1d1a] hover:underline ${focusRing}`
const stepIcons = { done: stepDone, current: stepCurrent, todo: stepTodo }

// "Today, 1:15pm" → "Placed today at 1:15pm"
const placedLine = (placed) => `Placed ${placed.charAt(0).toLowerCase()}${placed.slice(1).replace(', ', ' at ')}`

function PanelHead({ title, children }) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="min-w-0 flex-1 text-[15px] font-semibold text-[#1f1d1a]">{title}</h2>
      {children}
    </div>
  )
}

function KeyValue({ label, strong = false, children }) {
  return (
    <div className="flex items-start gap-3 text-[13px]">
      <dt className="w-[120px] shrink-0 text-[#7a7772]">{label}</dt>
      <dd className={`min-w-0 flex-1 text-[#1f1d1a] ${strong ? 'font-semibold' : 'font-medium'}`}>{children}</dd>
    </div>
  )
}

// Notes, events and messages below are only ever added to, so their position identifies them.
function DesktopOrderDetail({ order }) {
  const location = useLocation()
  const { updateOrder } = useOrders()
  const { user } = useAdmin()
  const actions = useOrderActions(order, location.state?.notice)
  const { notice, setNotice, dialog, setDialog, closed, refundable, canAssign, log, next, returned } = actions
  const [tab, setTab] = useState('items')
  const [editing, setEditing] = useState(null)
  const [noteDraft, setNoteDraft] = useState(null)

  const paid = paymentPill(order)
  const status = orderStatuses[order.status]
  const summary = orderSummary(order)
  const delivery = orderDelivery(order)
  const steps = progressSteps(order)
  const messages = orderMessages(order)

  const sendUpdate = () => {
    actions.sendUpdate()
    setTab('messages')
  }
  const saveDelivery = (event) => {
    event.preventDefault()
    if (!editing.address.trim()) return
    updateOrder(order.id, { customer: { ...order.customer, address: editing.address.trim(), gps: editing.gps.trim() }, activity: log('Changed the delivery address') })
    setEditing(null)
    setNotice('Delivery address updated.')
  }
  const saveNote = (event) => {
    event.preventDefault()
    if (!noteDraft.trim()) return
    updateOrder(order.id, { notes: [...(order.notes ?? []), { text: noteDraft.trim(), by: user.name, at: nowLabel }] })
    setNoteDraft(null)
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[13px]">
        <Link to="/admin/orders" className={`flex items-center gap-2 rounded-[4px] font-medium text-[#5b5853] hover:text-[#1f1d1a] ${focusRing}`}>
          <img src={arrowLeft} alt="" />
          Orders
        </Link>
        <span aria-hidden="true" className="text-[#7a7772]">
          /
        </span>
        <span aria-current="page" className="font-medium text-[#1f1d1a]">
          {order.id}
        </span>
      </nav>
      <DetailHeader
        title={`Order ${order.id}`}
        pills={
          <>
            <StatusPill tone={paid.tone}>{paid.label.split(' · ')[0]}</StatusPill>
            <StatusPill tone={status.tone}>{status.label}</StatusPill>
          </>
        }
        actions={
          <>
            {!closed && (
              <Button variant="outline" className="text-[#b42318]!" onClick={() => setDialog('cancel')}>
                Cancel order
              </Button>
            )}
            <Button variant="outline" icon={chatIcon} onClick={sendUpdate}>
              Send WhatsApp update
            </Button>
            <Button variant="outline" icon={downloadIcon} to={`/admin/orders/${order.id}/packing-slip`}>
              Print packing slip
            </Button>
            {next && (
              <Button icon={next.icon} onClick={next.run}>
                {next.label}
              </Button>
            )}
            {returned && <Button to={`/admin/orders/returns/${returned.id}`}>Review return</Button>}
          </>
        }
      >
        {placedLine(order.placed)} · HOME &amp; CO. store · {itemsLabel(order)}
      </DetailHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full shrink-0 flex-col gap-4 lg:w-[340px]">
          <section className={panel}>
            <PanelHead title="Customer">
              <Link to={customerPath(order.customer)} className={panelLink}>
                View profile
              </Link>
            </PanelHead>
            <div className="flex items-center gap-2.5">
              <Avatar initials={order.customer.initials} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[14px] font-medium text-[#1f1d1a]">{order.customer.name}</span>
                <span className="truncate text-[12px] text-[#7a7772]">{order.customer.history ?? 'First order'}</span>
              </div>
            </div>
            <dl className="flex flex-col gap-3">
              {order.customer.email && (
                <KeyValue label="Email">
                  <span className="break-words">{order.customer.email}</span>
                </KeyValue>
              )}
              <KeyValue label="Phone / WhatsApp">{order.customer.phone}</KeyValue>
            </dl>
          </section>
          <section className={panel}>
            <PanelHead title="Delivery">
              {!editing && !closed && (
                <button type="button" onClick={() => setEditing({ address: order.customer.address ?? '', gps: order.customer.gps ?? '' })} className={panelLink}>
                  Edit
                </button>
              )}
            </PanelHead>
            {editing ? (
              <form onSubmit={saveDelivery} noValidate className="flex flex-col gap-3">
                <Field label="Address" value={editing.address} onChange={(event) => setEditing({ ...editing, address: event.target.value })} error={editing.address.trim() ? '' : 'Enter the delivery address.'} />
                <Field label="GhanaPost GPS" value={editing.gps} onChange={(event) => setEditing({ ...editing, gps: event.target.value })} />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    Save
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setEditing(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <dl className="flex flex-col gap-3">
                <KeyValue label="Address">{order.customer.address ?? order.customer.area}</KeyValue>
                {order.customer.gps && <KeyValue label="GhanaPost GPS">{order.customer.gps}</KeyValue>}
                <KeyValue label="Method">
                  {delivery.label} · {formatGhs(delivery.fee)}
                </KeyValue>
                <KeyValue label="Expected">{order.status === 'cancelled' ? '—' : order.status === 'delivered' || order.status === 'return-requested' ? 'Delivered' : (delivery.expected ?? 'Not set')}</KeyValue>
              </dl>
            )}
            <button
              type="button"
              disabled={!canAssign}
              onClick={() => setDialog('assign')}
              className={`flex items-center gap-2 rounded-[10px] border border-[#d2d0cc] py-2.5 pr-3 pl-[14px] text-left text-[13px] font-medium transition-colors hover:bg-[#fbfaf9] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-transparent ${focusRing}`}
            >
              <img src={truckInk} alt="" className="shrink-0" />
              <span className={`min-w-0 flex-1 truncate ${order.rider ? 'text-[#1f1d1a]' : 'text-[#7a7772]'}`}>{order.rider ? order.rider.name : canAssign ? 'Choose a rider or courier' : closed ? 'No rider to choose' : 'Pack the order to choose a rider'}</span>
              <img src={chevronDown} alt="" className="shrink-0" />
            </button>
          </section>
          <section className={panel}>
            <PanelHead title="Payment" />
            <dl className="flex flex-col gap-3">
              <KeyValue label="Method">{paymentMethodLabel(order)}</KeyValue>
              {order.payment.status === 'paid' || order.payment.status === 'refunded' ? (
                <>
                  <KeyValue label="Processed by">Paystack · ref {paymentReference(order)}</KeyValue>
                  <KeyValue label="Paid on">{order.payment.paidOn ?? placedOn(order)}</KeyValue>
                  <KeyValue label="Amount" strong>
                    {formatGhsExact(summary.paid)}
                  </KeyValue>
                </>
              ) : (
                <KeyValue label="Status" strong>
                  {order.payment.status === 'failed' ? 'Payment failed' : `Awaiting ${formatGhsExact(summary.paid)}`}
                </KeyValue>
              )}
              {order.payment.refundedAmount > 0 && (
                <KeyValue label="Refunded" strong>
                  {formatGhsExact(order.payment.refundedAmount)}
                </KeyValue>
              )}
            </dl>
            {refundable && (
              <button type="button" onClick={() => setDialog('refund')} className={`self-start rounded-[4px] text-[13px] font-semibold text-[#a80000] hover:underline ${focusRing}`}>
                Issue a refund
              </button>
            )}
          </section>
          <section className={panel}>
            <PanelHead title="Internal notes">
              {noteDraft === null && (
                <button type="button" onClick={() => setNoteDraft('')} className={panelLink}>
                  Add
                </button>
              )}
            </PanelHead>
            {(order.notes ?? []).map((note, index) => (
              <div key={index} className="flex flex-col gap-1.5 rounded-[12px] bg-[#fff9e6] px-[14px] py-3">
                <p className="text-[13px] text-[#1f1d1a]">{note.text}</p>
                <p className="text-[12px] text-[#7a7772]">
                  {note.by} · {note.at}
                </p>
              </div>
            ))}
            {noteDraft === null ? (
              !order.notes?.length && <p className="text-[13px] text-[#7a7772]">No notes yet. Notes are only seen by staff.</p>
            ) : (
              <form onSubmit={saveNote} className="flex flex-col gap-3">
                <TextAreaField label="New note" autoFocus value={noteDraft} onChange={(event) => setNoteDraft(event.target.value)} placeholder="Only staff can see this" />
                <div className="flex gap-2">
                  <Button type="submit" size="sm" disabled={!noteDraft.trim()}>
                    Save note
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => setNoteDraft(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
          <section className="flex flex-col overflow-hidden rounded-[18px] border border-[#e7e5e1] bg-white pt-4">
            <div className="px-6">
              <Tabs
                label="Order details"
                active={tab}
                onChange={setTab}
                tabs={[
                  { id: 'items', label: 'Items', count: order.items.length },
                  { id: 'timeline', label: 'Timeline' },
                  { id: 'messages', label: 'Messages', count: messages.length },
                  { id: 'activity', label: 'Activity' },
                ]}
              />
            </div>
            {tab === 'items' && (
              <>
                <div className="relative overflow-x-auto">
                  <table className={`${table.table} min-w-[620px]`}>
                    <colgroup>
                      <col />
                      <col className="w-[146px]" />
                      <col className="w-[56px]" />
                      <col className="w-[106px]" />
                      <col className="w-[110px]" />
                    </colgroup>
                    <thead>
                      <tr className={table.headRow}>
                        <th scope="col" className={`${table.headCell} pr-4 pl-5`}>Product</th>
                        <th scope="col" className={`${table.headCell} pr-4`}>Options</th>
                        <th scope="col" className={`${table.headCell} pr-4 text-right`}>Qty</th>
                        <th scope="col" className={`${table.headCell} pr-4 text-right`}>Price</th>
                        <th scope="col" className={`${table.headCell} pr-5 text-right`}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, index) => (
                        <tr key={index} className="border-b border-[#e7e5e1]">
                          <td className="py-[14px] pr-4 pl-5">
                            <div className="flex items-center gap-3">
                              <ProductThumb image={item.image} />
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <span className={table.title}>{item.title ?? item.name}</span>
                                {item.sku && <span className={table.sub}>SKU {item.sku}</span>}
                              </div>
                            </div>
                          </td>
                          <td className={`${table.cell} truncate pr-4`}>{item.options ?? '—'}</td>
                          <td className={`${table.cell} pr-4 text-right`}>{item.qty}</td>
                          <td className={`${table.cell} pr-4 text-right whitespace-nowrap`}>{formatGhs(item.price)}</td>
                          <td className={`${table.cell} pr-5 text-right whitespace-nowrap`}>{formatGhs(item.price * item.qty)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <dl className="flex w-full max-w-[408px] flex-col gap-2.5 self-end px-6 pt-4 pb-5 text-[14px]">
                  <div className="flex gap-6">
                    <dt className="min-w-0 flex-1 text-[#5b5853]">Subtotal</dt>
                    <dd className="font-medium whitespace-nowrap text-[#1f1d1a]">{formatGhsExact(summary.subtotal)}</dd>
                  </div>
                  {summary.discount > 0 && (
                    <div className="flex gap-6">
                      <dt className="min-w-0 flex-1 text-[#5b5853]">Discount · {order.discount.code}</dt>
                      <dd className="font-medium whitespace-nowrap text-[#1f1d1a]">− {formatGhsExact(summary.discount)}</dd>
                    </div>
                  )}
                  <div className="flex gap-6">
                    <dt className="min-w-0 flex-1 text-[#5b5853]">Delivery · {delivery.label}</dt>
                    <dd className="font-medium whitespace-nowrap text-[#1f1d1a]">{formatGhsExact(summary.delivery)}</dd>
                  </div>
                  <div className="flex gap-6 font-semibold text-[#1f1d1a]">
                    <dt className="min-w-0 flex-1 text-[16px]">{order.payment.status === 'paid' || order.payment.status === 'refunded' ? 'Total paid' : 'Total due'}</dt>
                    <dd className="text-[18px] whitespace-nowrap">{formatGhsExact(summary.paid)}</dd>
                  </div>
                </dl>
              </>
            )}
            {tab === 'timeline' && (
              <ol className="flex flex-col px-6 py-2">
                {orderTimeline(order).map((entry, index) => (
                  <li key={index} className="flex items-baseline gap-4 border-b border-[#e7e5e1] py-3 last:border-b-0">
                    <span className="min-w-0 flex-1 text-[14px] font-medium text-[#1f1d1a]">{entry.text}</span>
                    <span className="shrink-0 text-[12px] text-[#7a7772]">{entry.at}</span>
                  </li>
                ))}
              </ol>
            )}
            {tab === 'messages' && (
              <ul className="flex flex-col gap-3 px-6 py-5">
                {messages.map((message, index) => (
                  <li key={index} className="flex max-w-[520px] flex-col gap-1.5 self-end rounded-[14px] bg-[#dbf7e0] p-[14px]">
                    <p className="text-[13px] text-[#111]">{message.text}</p>
                    <p className="text-[12px] text-[#5b5853]">WhatsApp to {order.customer.phone}{message.at && ` · ${message.at}`}</p>
                  </li>
                ))}
              </ul>
            )}
            {tab === 'activity' && (
              <ul className="flex flex-col px-6 py-2">
                {orderActivity(order).map((entry, index) => (
                  <li key={index} className="flex items-baseline gap-4 border-b border-[#e7e5e1] py-3 last:border-b-0">
                    <span className="min-w-0 flex-1 text-[14px] text-[#1f1d1a]">
                      <span className="font-medium">{entry.by}</span> · {entry.text}
                    </span>
                    <span className="shrink-0 text-[12px] text-[#7a7772]">{entry.at}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="flex flex-col gap-4 rounded-[18px] border border-[#e7e5e1] bg-white px-6 py-[22px]">
            <h2 className="text-[16px] font-semibold text-[#1f1d1a]">Delivery progress</h2>
            <div className="relative overflow-x-auto">
              <ol className="flex min-w-[560px]">
                {steps.map((step, index) => (
                  <li key={step.label} aria-current={step.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <div className="flex items-center">
                      <img src={stepIcons[step.state]} alt="" className="shrink-0" />
                      {index < steps.length - 1 && <span className={`h-[3px] min-w-0 flex-1 ${step.state === 'done' ? 'bg-[#039855]' : 'bg-[#efeeeb]'}`} />}
                    </div>
                    <p className={`pr-2 text-[13px] font-semibold ${step.state === 'todo' ? 'text-[#7a7772]' : 'text-[#1f1d1a]'}`}>
                      {step.label}
                      <span className="sr-only">{step.state === 'done' ? ' (done)' : step.state === 'current' ? ' (next)' : ''}</span>
                    </p>
                    <p className="max-w-[140px] pr-2 text-[12px] text-[#7a7772]">{step.note}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </div>
      </div>
      <OrderDialogs order={order} dialog={dialog} setDialog={setDialog} setNotice={setNotice} />
    </>
  )
}

// Keyed by the order, so the open tab, dialogs and drafts do not carry over from one order to the next.
// The phone design is a different layout (see MobileOrderDetail).
function OrderDetailPage() {
  const { orderId } = useParams()
  const { getOrder, loading } = useOrders()
  const desktop = useIsDesktop()
  const order = getOrder(orderId)
  if (loading) return null
  if (!order) return <OrderNotFound title="Order not found">There is no order {orderId}.</OrderNotFound>
  return desktop ? <DesktopOrderDetail key={orderId} order={order} /> : <MobileOrderDetail key={orderId} order={order} />
}

export default OrderDetailPage
