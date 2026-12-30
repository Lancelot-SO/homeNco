import { useLocation } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import chatIcon from '../../assets/orders/chat-ink-16.svg'
import phoneIcon from '../../assets/orders/phone-ink-16.svg'
import Button from '../../components/Button'
import { ModalRow } from '../../components/Modal'
import StatusPill from '../../components/StatusPill'
import OrderDialogs from '../../components/orders/OrderDialogs'
import ProductThumb from '../../components/orders/ProductThumb'
import { useOrderActions } from '../../components/orders/useOrderActions'
import { usePageHeading } from '../../components/pageHeading'
import { focusRing } from '../../components/styles'
import { formatGhs, formatGhsExact, orderDelivery, orderStatuses, orderSummary, paymentMethodLabel, paymentPill } from '../../data/orders'

const tile = 'flex flex-col gap-3 rounded-[16px] border border-line bg-white p-4'
const iconButton = `flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5] ${focusRing}`
const barButton = 'min-w-0 flex-1 px-4 py-[13px] text-[14px]'
const textButton = `rounded-[4px] text-[13px] font-semibold hover:underline ${focusRing}`

// "East Legon, Accra" → "Accra"; "Kumasi" stays.
const town = (area) => area.split(', ').at(-1)

// An order on a phone: who, what and where, with the next step in a bar fixed over the tab bar.
function MobileOrderDetail({ order }) {
  const location = useLocation()
  const { notice, setNotice, dialog, setDialog, closed, refundable, next, returned, sendUpdate } = useOrderActions(order, location.state?.notice)
  usePageHeading(order.id, order.placed)

  const paid = paymentPill(order)
  const status = orderStatuses[order.status]
  const summary = orderSummary(order)
  const delivery = orderDelivery(order)
  const settled = order.payment.status === 'paid' || order.payment.status === 'refunded'

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <StatusPill tone={paid.tone} className="rounded-[10px]">
          {paid.label.split(' · ')[0]}
        </StatusPill>
        <StatusPill tone={status.tone} className="rounded-[10px]">
          {status.label}
        </StatusPill>
      </div>
      <p role="status" className={notice ? 'text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <section className={tile}>
        <h2 className="text-[15px] font-semibold text-[#111]">Customer</h2>
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[13px] font-semibold text-[#111]">
            {order.customer.initials}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-[14px] font-semibold text-[#111]">{order.customer.name}</span>
            <span className="truncate text-[12px] text-[#6b6b6b]">
              {order.customer.phone} · {town(order.customer.area)}
            </span>
          </div>
          <a href={`tel:${order.customer.phone.replaceAll(' ', '')}`} aria-label={`Call ${order.customer.name}`} className={iconButton}>
            <img src={phoneIcon} alt="" />
          </a>
          <button type="button" onClick={sendUpdate} aria-label={`Send ${order.customer.name} a WhatsApp update`} className={iconButton}>
            <img src={chatIcon} alt="" />
          </button>
        </div>
      </section>
      <section className={tile}>
        <h2 className="text-[15px] font-semibold text-[#111]">Items ({order.items.length})</h2>
        {/* An order's lines never change here, so their position identifies them. */}
        <ul className="flex flex-col gap-3">
          {order.items.map((item, index) => (
            <li key={index} className="flex items-center gap-2.5">
              <ProductThumb image={item.image} size="sm" />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[13px] font-semibold text-[#111]">{item.title ?? item.name}</span>
                <span className="truncate text-[12px] text-[#6b6b6b]">{[item.options, `Qty ${item.qty}`].filter(Boolean).join(' · ')}</span>
              </div>
              <span className="shrink-0 text-[13px] font-semibold whitespace-nowrap text-[#111]">{formatGhs(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className={tile}>
        <h2 className="text-[15px] font-semibold text-[#111]">Payment &amp; delivery</h2>
        <ModalRow label={settled ? 'Total paid' : 'Total due'}>{formatGhsExact(summary.paid)}</ModalRow>
        <ModalRow label="Method">{paymentMethodLabel(order)}</ModalRow>
        <ModalRow label="Delivery">
          {delivery.short} · {town(order.customer.area)}
        </ModalRow>
        <ModalRow label="Address">{[(order.customer.district ?? order.customer.area).split(',')[0], order.customer.gps].filter(Boolean).join(' · ')}</ModalRow>
        {order.rider && <ModalRow label="Rider">{order.rider.name}</ModalRow>}
        {order.payment.refundedAmount > 0 && <ModalRow label="Refunded">{formatGhsExact(order.payment.refundedAmount)}</ModalRow>}
      </section>
      {(refundable || !closed) && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 px-1 pt-1">
          {refundable && (
            <button type="button" onClick={() => setDialog('refund')} className={`${textButton} text-[#a80000]`}>
              Issue a refund
            </button>
          )}
          {!closed && (
            <button type="button" onClick={() => setDialog('cancel')} className={`${textButton} text-[#a80000]`}>
              Cancel order
            </button>
          )}
        </div>
      )}
      {/* Takes the tab bar's place (74px, z-30) while an order is open, as the design shows. */}
      <div className="fixed inset-x-0 bottom-0 z-[35] flex min-h-[74px] items-start gap-2.5 border-t border-line bg-white px-4 pt-[14px] pb-[max(14px,env(safe-area-inset-bottom))]">
        <Button variant="secondary" size={null} icon={downloadIcon} to={`/admin/orders/${order.id}/packing-slip`} className={barButton}>
          Print slip
        </Button>
        {next && (
          <Button size={null} icon={next.icon} onClick={next.run} className={barButton}>
            {next.label === 'Send payment reminder' ? 'Send reminder' : next.label}
          </Button>
        )}
        {returned && (
          <Button size={null} to={`/admin/orders/returns/${returned.id}`} className={barButton}>
            Review return
          </Button>
        )}
      </div>
      <OrderDialogs order={order} dialog={dialog} setDialog={setDialog} setNotice={setNotice} />
    </>
  )
}

export default MobileOrderDetail
