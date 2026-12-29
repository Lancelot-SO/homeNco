import { useState } from 'react'
import { Link, useParams } from 'react-router'
import MobilePageBar from '../components/MobilePageBar'
import ReturnNotFound from '../components/ReturnNotFound'
import ReturnProgress from '../components/ReturnProgress'
import { getReturnPhotos } from '../components/returnPhotoStore'
import { secondaryButton } from '../components/overlayStyles'
import { formatMoney, whatsappNumber } from '../data/basket'
import { getReturnReason, pickupWindows, refundDestination, refundSummary, returnDate, returnPolicy, returnStatusLabel, returnTimeline, returnWarehouse } from '../data/returns'
import { useOrders } from '../orders/orders'

const link = 'rounded-[4px] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const crumb = `${link} hover:text-[#111]`
const action = `${link} text-[14px] leading-[1.5] font-semibold text-[#111]`
const card = 'rounded-[14px] border border-line'
const cardLabel = 'text-[13px] leading-[1.5] font-medium text-[#6b6b6b]'

// What the pickup / drop-off card says at each stage: { label, title, text }
const collection = ({ status, method, window, address, id }) => {
  if (status === 'refunded') return { label: 'Refund', title: 'Refund sent', text: 'We’ve received the item and sent your refund.' }
  if (status === 'received') return { label: 'Received', title: 'We have your item', text: 'We’re checking it now. Your refund follows once that’s done.' }
  if (method === 'dropoff') return { label: 'Drop-off', title: returnWarehouse.hours, text: `${returnWarehouse.address} · Bring your return number, ${id}.`, short: `Bring it to our ${returnWarehouse.name}.` }
  const where = address ? `${address} · ` : ''
  if (status === 'scheduled') return { label: 'Pickup', title: window ?? 'Time to be confirmed', text: `${where}The rider will call before arriving.`, short: 'The rider will call before arriving.' }
  return { label: 'Pickup', title: 'Next working day', text: `${where}We’ll confirm a time on WhatsApp once your return is approved.`, short: 'We’ll confirm a time on WhatsApp once it’s approved.' }
}

function WindowPicker({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Pickup time" className="flex flex-wrap gap-2">
      {pickupWindows.map((option) => (
        <label
          key={option}
          className={`cursor-pointer rounded-[10px] border px-3 py-2 text-[13px] leading-[1.5] font-medium text-[#111] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
            option === value ? 'border-[#111] shadow-[0_0_0_0.5px_#111]' : 'border-line hover:border-[#ccc]'
          }`}
        >
          <input type="radio" name="pickup-window" checked={option === value} onChange={() => onChange(option)} className="sr-only" />
          {option}
        </label>
      ))}
    </div>
  )
}

// "4.5 Return status". Changing the pickup time or switching to drop-off is local to this page view.
function ReturnStatusView({ item, order }) {
  const [method, setMethod] = useState(item.method ?? 'pickup')
  const [window, setWindow] = useState(item.pickup?.window ?? pickupWindows[0])
  const [picking, setPicking] = useState(false)

  const reason = getReturnReason(item.reason)
  const reasonShort = reason?.short ?? 'Return'
  const lines = (item.items ?? []).map((line) => ({ ...line, item: order?.items?.find((entry) => entry.key === line.key) }))
  const refund = item.refund ?? (order ? refundSummary(order, item.items, item.reason) : { total: 0, to: refundDestination(order) })
  const photos = (getReturnPhotos(item.id) ?? item.photos ?? []).filter((photo) => photo.url)

  const status = { blue: item.status !== 'refunded', label: returnStatusLabel(item, method) }
  const pill = status.blue ? 'bg-[#edf2ff] text-[#2659cc]' : 'bg-[#edf7f0] text-[#027a48]'
  const open = !['received', 'refunded'].includes(item.status)
  const canChangeTime = open && item.status === 'scheduled' && method === 'pickup'
  const details = collection({ status: item.status, method, window, address: order?.details?.delivery?.address, id: item.id })
  const help = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello HOME & CO., I need help with return ${item.id} (order ${item.orderId}).`)}`

  const switchMethod = () => {
    setMethod(method === 'pickup' ? 'dropoff' : 'pickup')
    setPicking(false)
  }
  const chooseWindow = (value) => {
    setWindow(value)
    setPicking(false)
  }

  return (
    <>
      <MobilePageBar title={`Return ${item.id}`} backTo={`/orders/${item.orderId}`} />
      <div className="flex flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <div className="hidden items-center gap-3 lg:flex">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
              <Link to="/orders" className={crumb}>
                Orders
              </Link>
              {' / '}
              <Link to={`/orders/${item.orderId}`} className={crumb}>
                {item.orderId}
              </Link>
              {' / '}
              <span aria-current="page">Return {item.id}</span>
            </nav>
            <div className="flex items-center gap-[14px]">
              <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap text-[#111]">Return {item.id}</h1>
              <p className={`rounded-[10px] px-2.5 py-[5px] text-[12px] leading-[1.5] font-semibold whitespace-nowrap ${pill}`}>
                <span className="sr-only">Status: </span>
                {status.label}
              </p>
            </div>
            <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">{[returnDate(item.createdAt) && `Requested ${returnDate(item.createdAt)}`, reasonShort].filter(Boolean).join(' · ')}</p>
          </div>
          <a href={help} target="_blank" rel="noreferrer" className={secondaryButton}>
            WhatsApp us
          </a>
        </div>

        {/* Mobile: status and what happens next. */}
        <section aria-label="Status" className={`flex flex-col gap-1.5 rounded-[14px] p-[18px] leading-[1.5] lg:hidden ${status.blue ? 'bg-[#edf2ff]' : 'bg-[#edf7f0]'}`}>
          <p className={`text-[13px] font-semibold ${status.blue ? 'text-[#2659cc]' : 'text-[#027a48]'}`}>{status.label}</p>
          <p className="text-[22px] font-semibold text-[#111]">{details.title}</p>
          <p className="text-[13px] text-[#4a4a4a]">{details.short ?? details.text}</p>
        </section>

        <ReturnProgress steps={returnTimeline(item, { method, window })} />

        <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-3 lg:items-start lg:gap-6">
          <section aria-labelledby="return-items-title" className={`flex flex-col gap-3 p-3 lg:p-6 ${card}`}>
            <h2 id="return-items-title" className={`sr-only lg:not-sr-only ${cardLabel}`}>
              Returning
            </h2>
            <ul className="flex flex-col gap-3">
              {lines.map((line) => (
                <li key={line.key} className="flex items-center gap-3 lg:gap-[14px]">
                  <span aria-hidden className="size-[52px] shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] lg:size-[72px] lg:rounded-[14px]">
                    {line.item?.image && <img src={line.item.image} alt="" loading="lazy" className="size-full object-cover mix-blend-multiply" />}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
                    <p className="text-[14px] font-semibold text-[#111] lg:text-[16px]">{line.item?.name ?? 'Item from this order'}</p>
                    <p className="text-[12px] text-[#6b6b6b] lg:text-[13px]">
                      <span className="lg:hidden">
                        {reasonShort} · Qty {line.quantity}
                      </span>
                      <span className="hidden lg:inline">
                        Qty {line.quantity} · Reason: {reasonShort.toLowerCase()}
                      </span>
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {photos.length > 0 && (
              <ul aria-label="Photos you added" className="hidden flex-wrap gap-2 lg:flex">
                {photos.map((photo) => (
                  <li key={photo.id ?? photo.url} className="size-14 overflow-hidden rounded-[10px] bg-[#f5f5f5]">
                    <img src={photo.url} alt={photo.name} loading="lazy" className="size-full object-cover" />
                  </li>
                ))}
              </ul>
            )}
            {open && <p className="hidden text-[14px] leading-[1.5] text-[#4a4a4a] lg:block">{returnPolicy.packing[method] ?? returnPolicy.packing.pickup}</p>}
          </section>

          <section aria-labelledby="return-collection-title" className={`hidden flex-col gap-2 p-6 leading-[1.5] lg:flex ${card}`}>
            <h2 id="return-collection-title" className={cardLabel}>
              {details.label}
            </h2>
            <p aria-live="polite" className="text-[20px] font-semibold text-[#111]">
              {details.title}
            </p>
            <p className="text-[14px] text-[#4a4a4a]">{details.text}</p>
            {picking && canChangeTime && <WindowPicker value={window} onChange={chooseWindow} />}
            {open && (
              <div className="flex flex-wrap gap-x-3 gap-y-1">
                {canChangeTime && (
                  <button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)} className={action}>
                    Change time
                  </button>
                )}
                <button type="button" onClick={switchMethod} className={action}>
                  {method === 'pickup' ? 'Switch to drop-off' : 'Switch to pickup'}
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="return-refund-title" className="flex flex-col gap-1 rounded-[12px] border border-line bg-white p-4 leading-[1.5] lg:gap-2.5 lg:p-6">
            <h2 id="return-refund-title" className="text-[12px] font-medium text-[#6b6b6b] lg:text-[13px]">
              <span className="lg:hidden">Refund</span>
              <span className="hidden lg:inline">Your refund</span>
            </h2>
            <p className="text-[15px] font-semibold text-[#111] lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              {formatMoney(refund.total)}
              <span className="lg:hidden"> to {refund.to}</span>
            </p>
            <p className="text-[12px] text-[#6b6b6b] lg:max-w-[320px] lg:text-[14px] lg:text-[#4a4a4a]">
              <span className="lg:hidden">{returnPolicy.refundAfterReceiptShort}</span>
              <span className="hidden lg:inline">
                To {refund.to}, {returnPolicy.refundAfterReceipt}
              </span>
            </p>
          </section>
        </div>

        {/* Mobile actions. */}
        <div className="flex flex-col gap-[18px] lg:hidden">
          {picking && canChangeTime && <WindowPicker value={window} onChange={chooseWindow} />}
          {canChangeTime && (
            <button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)} className={`${secondaryButton} w-full`}>
              Change pickup time
            </button>
          )}
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            {open && (
              <button type="button" onClick={switchMethod} className={action}>
                {method === 'pickup' ? 'Switch to drop-off' : 'Switch to pickup'}
              </button>
            )}
            <Link to={`/orders/${item.orderId}`} className={action}>
              View order
            </Link>
            <a href={help} target="_blank" rel="noreferrer" className={action}>
              WhatsApp us
            </a>
          </div>
        </div>
      </div>
    </>
  )
}

function ReturnStatus() {
  const { id } = useParams()
  const { getReturn, getOrder } = useOrders()
  const item = getReturn(id)
  if (!item) return <ReturnNotFound title="We can’t find that return" text={`There is no return ${id} on this device.`} />
  return <ReturnStatusView key={item.id} item={item} order={getOrder(item.orderId)} />
}

export default ReturnStatus
