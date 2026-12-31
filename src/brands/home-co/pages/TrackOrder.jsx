import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import MobilePageBar from '../components/MobilePageBar'
import TrackHelp from '../components/TrackHelp'
import TrackLookupForm from '../components/TrackLookupForm'
import TrackMap from '../components/TrackMap'
import TrackNotFound from '../components/TrackNotFound'
import TrackProgress from '../components/TrackProgress'
import TrackStatus from '../components/TrackStatus'
import TrackUpdates from '../components/TrackUpdates'
import { localPhone, lookupCopy, trackingFor } from '../data/tracking'
import { trackOrder } from '../orders/orderApi'
import { useOrders } from '../orders/orders'

// "10497" → "HC-10497"
const orderNumber = (value) => {
  const text = value.trim().toUpperCase().replace(/\s+/g, '')
  return /^\d+$/.test(text) ? `HC-${text}` : text
}

// /track-order?order=HC-10482. A signed-in shopper sees their own orders (the most recent one without the
// parameter). Anyone else finds an order with its number and the phone number used at checkout.
function TrackOrder() {
  const { orders, getOrder, loading } = useOrders()
  const [params, setParams] = useSearchParams()
  const orderRef = useRef(null)
  // The phone number typed into the form stays out of the URL; it is checked against the order it was sent with.
  const [lookup, setLookup] = useState(null)
  // What the database answered for an order number + phone: { key, order } (order is null when they do not match).
  const [answer, setAnswer] = useState(null)

  const requested = params.get('order')?.trim() ?? ''
  const own = requested ? getOrder(requested) : orders[0]
  const phone = lookup && lookup.order === requested.toUpperCase() ? lookup.phone : ''
  const key = `${orderNumber(requested)}|${phone}`

  useEffect(() => {
    if (!requested || !phone) return undefined
    let active = true
    trackOrder(orderNumber(requested), phone).then(
      (result) => active && setAnswer({ key, order: result }),
      () => active && setAnswer({ key, order: null }),
    )
    return () => {
      active = false
    }
  }, [requested, phone, key])

  const answered = answer?.key === key ? answer : null
  const searching = phone ? !answered : loading
  const order = (phone ? answered?.order : own) ?? undefined
  const tracking = order && trackingFor(order)
  const missing = Boolean(requested) && !order && !searching

  const submit = (values) => {
    setLookup(values)
    setParams({ order: values.order })
  }

  const retry = () => {
    orderRef.current?.focus()
    orderRef.current?.select()
  }

  return (
    <>
      <MobilePageBar title={lookupCopy.title} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-9 lg:pb-0">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-6">
          <h1 className="sr-only text-[40px] leading-[1.12] font-semibold tracking-[-0.015em] whitespace-nowrap text-[#1f1d1a] lg:not-sr-only">{lookupCopy.title}</h1>
          <TrackLookupForm
            key={requested}
            defaultOrder={requested || order?.id || ''}
            defaultPhone={phone || localPhone(order?.details?.contact?.phone)}
            orderRef={orderRef}
            onSubmit={submit}
          />
        </div>

        {missing && (
          <>
            <TrackNotFound onRetry={retry} />
            <TrackHelp className="-mt-4 hidden w-[440px] self-end lg:flex" />
          </>
        )}

        {searching && !order && (
          <p role="status" className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">
            Looking for your order…
          </p>
        )}

        {!missing && !order && !searching && <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">{lookupCopy.empty}</p>}

        {order && (
          <div className="flex flex-col gap-5 lg:gap-3 xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start">
            {tracking.live ? (
              <TrackMap order={order} tracking={tracking} />
            ) : (
              <div className="flex flex-col gap-5 lg:items-start lg:rounded-[14px] lg:bg-[#f5f5f5] lg:p-6">
                <TrackStatus order={order} tracking={tracking} />
                <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:max-w-[520px] lg:text-[15px]">{tracking.message}</p>
                {getOrder(order.id) && <Link
                  to={`/orders/${order.id}`}
                  className="flex items-center justify-center rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] leading-[normal] font-semibold text-[#111] transition-colors hover:border-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]"
                >
                  View order
                </Link>}
              </div>
            )}
            <TrackUpdates updates={tracking.updates} className={tracking.live ? 'xl:h-[620px]' : ''} />
            <TrackProgress steps={tracking.steps} />
            <TrackHelp orderId={order.id} className="xl:self-stretch" />
          </div>
        )}
      </div>
    </>
  )
}

export default TrackOrder
