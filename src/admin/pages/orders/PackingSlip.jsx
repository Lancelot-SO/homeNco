import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import downloadIcon from '../../assets/icons/download-16.svg'
import Button from '../../components/Button'
import Checkbox from '../../components/Checkbox'
import StatusPill from '../../components/StatusPill'
import DetailHeader from '../../components/orders/DetailHeader'
import { orderDelivery, orderStatuses, paymentPill, placedOn } from '../../data/orders'
import { useOrders } from '../../session/orders'
import OrderNotFound from './OrderNotFound'

// Only the slips reach the printer: the admin's sidebar, top bar and this page's header are left out,
// and each slip starts a new sheet.
const printRules = `
@page { size: A4; margin: 12mm; }
@media print {
  body * { visibility: hidden; }
  .packing-slips, .packing-slips * { visibility: visible; }
  .packing-slips { position: absolute; inset: 0 0 auto 0; }
  .packing-slip { width: 100%; padding: 0; border: 0; box-shadow: none; break-after: page; }
}`

const storeLine = 'Spintex Road, Accra · +233 20 738 6135'
const slipHead = 'py-3 text-left text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'
const number = (order) => Number(order.id.replace(/\D/g, ''))

// Who carries it, as the slip's second delivery line.
const carrier = (order) => {
  const delivery = orderDelivery(order)
  if (delivery.key === 'pickup') return 'Customer collects at the Spintex store'
  if (delivery.courier) return `${delivery.courier} · waybill VIP-${number(order) + 45326}`
  return order.rider ? `Rider: ${order.rider.name}` : 'Store rider · not assigned yet'
}

function Slip({ order }) {
  // Ticks are for checking items off on screen while packing; they print as empty boxes to tick by hand.
  const [ticked, setTicked] = useState([])
  const all = order.items.length > 0 && ticked.length === order.items.length
  const delivery = orderDelivery(order)
  return (
    <article className="packing-slip flex w-[595px] max-w-full lg:p-10 flex-col gap-5 border border-line bg-white p-5 shadow-[0_4px_16px_0_#0000000f]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-[20px] font-bold text-[#111]">HOME &amp; CO.</p>
          <p className="text-[11px] text-[#6b6b6b]">{storeLine}</p>
        </div>
        <div className="flex flex-col items-end gap-1 whitespace-nowrap">
          <p className="text-[12px] font-semibold text-[#6b6b6b]">Packing slip</p>
          <p className="text-[18px] font-bold text-[#111]">{order.id}</p>
          <p className="text-[11px] text-[#6b6b6b]">{placedOn(order).split(',')[0]}</p>
        </div>
      </div>
      <div className="flex gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-[10px] font-semibold text-[#6b6b6b]">Ship to</h2>
          <p className="text-[12px] leading-[1.5] text-[#111]">
            {order.customer.name}
            <br />
            {[order.customer.district ?? order.customer.area, order.customer.gps].filter(Boolean).join(' · ')}
            <br />
            {order.customer.phone}
          </p>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-[10px] font-semibold text-[#6b6b6b]">Delivery</h2>
          <p className="text-[12px] leading-[1.5] text-[#111]">
            {delivery.label}
            <br />
            {carrier(order)}
            <br />
            Expected {delivery.slipExpected}
          </p>
        </div>
      </div>
      <div className="relative overflow-x-auto rounded-[8px] border border-line">
        <table className="w-full min-w-[420px] table-fixed border-collapse">
          <colgroup>
            <col className="w-[54px]" />
            <col />
            <col className="w-[126px]" />
            <col className="w-[60px]" />
          </colgroup>
          <thead>
            <tr className="bg-[#f5f5f5]">
              <th scope="col" className="py-3 pl-5 text-left">
                <Checkbox size="sm" checked={all} onChange={(on) => setTicked(on ? order.items.map((_, index) => index) : [])} aria-label={`Tick every item of ${order.id}`} className="align-middle" />
              </th>
              <th scope="col" className={slipHead}>Item</th>
              <th scope="col" className={slipHead}>SKU</th>
              <th scope="col" className={`${slipHead} pr-5 text-right`}>Qty</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-t border-line">
                <td className="py-[14px] pl-5">
                  <Checkbox size="sm" checked={ticked.includes(index)} onChange={(on) => setTicked(on ? [...ticked, index] : ticked.filter((entry) => entry !== index))} aria-label={`Packed: ${item.name}`} className="align-middle" />
                </td>
                <td className="py-[14px] pr-4">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[14px] text-[#111]">{item.title ?? item.name}</span>
                    {item.options && <span className="text-[12px] text-[#6b6b6b]">{item.options}</span>}
                  </div>
                </td>
                <td className="py-[14px] pr-4 text-[14px] whitespace-nowrap text-[#111]">{item.sku ?? '—'}</td>
                <td className="py-[14px] pr-5 text-right text-[14px] text-[#111]">{item.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[12px] whitespace-pre-wrap text-[#4a4a4a]">{'Packed by: ____________     Checked by: ____________'}</p>
      <p className="text-[11px] text-[#6b6b6b]">Thank you for shopping with us. Questions? WhatsApp +233 20 738 6135. Returns within 7 days.</p>
    </article>
  )
}

function PackingSlip() {
  const { orderId } = useParams()
  const [params] = useSearchParams()
  const { getOrder, loading } = useOrders()
  const [notice, setNotice] = useState('')
  const order = getOrder(orderId)
  if (loading) return null
  if (!order) return <OrderNotFound title="Order not found">There is no order {orderId} to print a slip for.</OrderNotFound>

  // "Print slips" on the Orders list sends the rest of the selection in ?with=.
  const others = (params.get('with') ?? '').split(',').map(getOrder).filter(Boolean)
  const slips = [order, ...others.filter((entry) => entry.id !== order.id)]
  const paid = paymentPill(order)
  const status = orderStatuses[order.status]

  return (
    <>
      <style>{printRules}</style>
      <DetailHeader
        title={slips.length > 1 ? 'Print packing slips' : 'Print packing slip'}
        pills={
          slips.length === 1 && (
            <>
              <StatusPill tone={paid.tone}>{paid.label.split(' · ')[0]}</StatusPill>
              <StatusPill tone={status.tone}>{status.label}</StatusPill>
            </>
          )
        }
        actions={
          <>
            <Button
              variant="secondary"
              icon={downloadIcon}
              onClick={() => {
                setNotice('Choose “Save as PDF” as the printer to download the slip.')
                window.print()
              }}
            >
              Download PDF
            </Button>
            <Button onClick={() => window.print()}>Print</Button>
          </>
        }
      >
        {slips.length > 1 ? `${slips.length} orders` : order.id} · A4 · prints {slips.length} page{slips.length === 1 ? '' : 's'}
      </DetailHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="packing-slips flex flex-col items-center gap-6">
        {slips.map((slip) => (
          <Slip key={slip.id} order={slip} />
        ))}
      </div>
    </>
  )
}

export default PackingSlip
