import { useState } from 'react'
import { Link, useParams } from 'react-router'
import truckIcon from '../../assets/orders/truck-white-16.svg'
import Button from '../../components/Button'
import Modal, { ModalActions, ModalRow } from '../../components/Modal'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import DetailHeader from '../../components/orders/DetailHeader'
import ProductThumb from '../../components/orders/ProductThumb'
import RadioCard from '../../components/orders/RadioCard'
import { card, focusRing } from '../../components/styles'
import { formatGhs } from '../../data/orders'
import { advanceReturn, rejectReasons, resolutions, returnNext, returnStatuses, returnWindow, storeCreditBonus, today } from '../../data/ordersReturns'
import { useOrders } from '../../session/orders'
import OrderNotFound from './OrderNotFound'

const softPill = 'inline-flex shrink-0 items-center rounded-[10px] px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap'

function ReturnDetail({ entry }) {
  const { getOrder, updateReturn } = useOrders()
  // Which dialog is open: 'reject', 'finish' or null.
  const [dialog, setDialog] = useState(null)
  const [reason, setReason] = useState(rejectReasons[0])
  const [notice, setNotice] = useState('')

  const status = returnStatuses[entry.status]
  const order = getOrder(entry.orderId)
  const options = resolutions(entry)
  const resolution = options.find((option) => option.id === (entry.resolution ?? 'refund'))
  const finished = entry.status === 'refunded' || entry.status === 'rejected'
  const inWindow = entry.daysSinceDelivery <= returnWindow
  const next = returnNext[entry.status]

  const advance = (events) => {
    updateReturn(entry.id, advanceReturn(entry, events))
    setNotice(`${entry.id}: ${returnNext[entry.status].event.toLowerCase()}.`)
  }
  const approveAndBook = () => {
    updateReturn(entry.id, { ...advanceReturn(entry, [returnNext.requested.event, returnNext.approved.event]), status: 'pickup-booked' })
    setNotice(`${entry.id} approved and the pickup booked.`)
  }
  const reject = () => {
    updateReturn(entry.id, { status: 'rejected', rejectReason: reason, timeline: [...entry.timeline, { date: today, text: `Return rejected · ${reason}` }] })
    setDialog(null)
    setNotice(`${entry.id} rejected. Let ${entry.customer.name} know why.`)
  }
  const finish = () => {
    // Money is involved, so only say it is done once it has been saved.
    updateReturn(entry.id, advanceReturn(entry, [resolution.event])).then((result) => setNotice(result.error ? '' : `${entry.id}: ${resolution.event.toLowerCase()}.`))
    // The database notes a refund against the order as it closes the return (see returnsApi.js).
    setDialog(null)
  }

  return (
    <>
      <DetailHeader
        title={`Return ${entry.id}`}
        pills={<StatusPill tone={status.tone}>{status.label}</StatusPill>}
        actions={
          <>
            {(entry.status === 'requested' || entry.status === 'approved') && (
              <Button variant="secondary" onClick={() => setDialog('reject')}>
                Reject
              </Button>
            )}
            {entry.status === 'requested' && (
              <Button icon={truckIcon} onClick={approveAndBook}>
                Approve &amp; book pickup
              </Button>
            )}
            {entry.status === 'approved' && (
              <Button icon={truckIcon} onClick={() => advance()}>
                {next.label}
              </Button>
            )}
            {entry.status === 'pickup-booked' && <Button onClick={() => advance()}>{next.label}</Button>}
            {entry.status === 'received' && <Button onClick={() => setDialog('finish')}>{resolution.finish}</Button>}
          </>
        }
      >
        {order ? (
          <Link to={`/admin/orders/${order.id}`} className={`rounded-[4px] hover:underline ${focusRing}`}>
            {entry.orderId}
          </Link>
        ) : (
          entry.orderId
        )}{' '}
        · {entry.customer.name} · requested {entry.requested}
      </DetailHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Item</h2>
            <div className="flex flex-wrap items-center gap-[14px]">
              <ProductThumb image={entry.image} size="lg" />
              <div className="flex min-w-0 flex-1 basis-[200px] flex-col gap-0.5">
                <p className="text-[15px] font-semibold text-[#111]">{entry.product}</p>
                <p className="text-[12px] text-[#6b6b6b]">
                  Qty {entry.qty} · {formatGhs(entry.amount)} · delivered {entry.delivered}
                </p>
              </div>
              <span className={`${softPill} ${inWindow ? 'bg-[#e8f7ee] text-[#027a48]' : 'bg-[#fff1f1] text-[#a80000]'}`}>{inWindow ? `Within ${returnWindow} days` : `After ${returnWindow} days`}</span>
            </div>
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Customer’s reason</h2>
            <span className={`${softPill} self-start bg-[#fff1f1] text-[#a80000]`}>{entry.reason}</span>
            {entry.quote && <p className="text-[14px] text-[#111]">“{entry.quote}”</p>}
            {entry.photos.length > 0 && (
              <ul aria-label={`${entry.photos.length} photo${entry.photos.length === 1 ? '' : 's'} from the customer`} className="flex flex-wrap gap-2">
                {entry.photos.map((url, index) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer" aria-label={`Open photo ${index + 1}`} className="block size-24 overflow-hidden rounded-[10px] bg-[#ececea]">
                      <img src={url} alt="" loading="lazy" className="size-full object-cover" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="return-resolution" className="text-[16px] font-semibold text-[#111]">
              Resolution
            </h2>
            <div role="radiogroup" aria-labelledby="return-resolution" className="flex flex-col gap-4">
              {options.map((option) => (
                <RadioCard key={option.id} name="resolution" checked={option.id === resolution.id} onChange={() => updateReturn(entry.id, { resolution: option.id })} disabled={finished} title={option.title} detail={option.detail} />
              ))}
            </div>
          </section>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-5 lg:w-[360px]">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Pickup</h2>
            <ModalRow label="Address">{entry.pickup.address}</ModalRow>
            <ModalRow label="Partner">{entry.pickup.partner}</ModalRow>
            <ModalRow label={entry.status === 'requested' || entry.status === 'approved' ? 'Earliest' : 'Booked for'}>{entry.pickup.earliest}</ModalRow>
            {entry.pickup.cost !== undefined && <ModalRow label="Cost to you">{formatGhs(entry.pickup.cost)}</ModalRow>}
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Timeline</h2>
            {/* Events are only ever added, so their position identifies them. */}
            <ol className="flex flex-col gap-4">
              {entry.timeline.map((event, index) => (
                <li key={index} className="flex items-start gap-3">
                  <span className="w-[42px] shrink-0 text-[12px] font-medium whitespace-nowrap text-[#6b6b6b]">{event.date}</span>
                  <span className="min-w-0 flex-1 text-[13px] text-[#111]">{event.text}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
      {dialog === 'reject' && (
        <Modal title={`Reject return ${entry.id}?`} subtitle={`Nothing is refunded. ${entry.customer.name} sees the reason on their return page.`} onClose={() => setDialog(null)}>
          <SelectField label="Reason" value={reason} onChange={setReason} options={rejectReasons} />
          <ModalActions>
            <Button variant="secondary" onClick={() => setDialog(null)}>
              Keep return
            </Button>
            <Button variant="danger" onClick={reject}>
              Reject return
            </Button>
          </ModalActions>
        </Modal>
      )}
      {dialog === 'finish' && (
        <Modal title={`${resolution.finish}?`} subtitle={`${entry.id} · ${entry.customer.name} · ${entry.product}`} onClose={() => setDialog(null)}>
          <div className="flex flex-col gap-5">
            {resolution.id === 'refund' && (
              <>
                <ModalRow label="Refund">
                  {formatGhs(entry.amount)} to {entry.method}
                </ModalRow>
                <ModalRow label="Arrives">{entry.refundTime}</ModalRow>
              </>
            )}
            {resolution.id === 'exchange' && <ModalRow label="Replacement">A new {entry.replacement}, delivered free</ModalRow>}
            {resolution.id === 'credit' && <ModalRow label="Store credit">{formatGhs(entry.amount + storeCreditBonus)}</ModalRow>}
            <ModalRow label="Customer">Sees the update on their return page</ModalRow>
          </div>
          <ModalActions>
            <Button variant="secondary" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button variant={resolution.id === 'refund' ? 'danger' : 'primary'} onClick={finish}>
              {resolution.id === 'refund' ? `Refund ${formatGhs(entry.amount)}` : resolution.finish}
            </Button>
          </ModalActions>
        </Modal>
      )}
    </>
  )
}

// Reached by return id (R-2292) or, from the Orders list, by the order's id (HC-10491).
function ReturnDetailPage() {
  const { returnId } = useParams()
  const { getReturn, loading } = useOrders()
  const entry = getReturn(returnId)
  if (loading) return null
  if (!entry)
    return (
      <OrderNotFound title="Return not found" back="/admin/orders/returns" backLabel="Back to returns">
        There is no return for {returnId}.
      </OrderNotFound>
    )
  return <ReturnDetail key={entry.id} entry={entry} />
}

export default ReturnDetailPage
