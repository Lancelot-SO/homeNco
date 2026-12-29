import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import MobilePageBar from '../components/MobilePageBar'
import TrackHelp from '../components/TrackHelp'
import TrackLookupForm from '../components/TrackLookupForm'
import TrackMap from '../components/TrackMap'
import TrackNotFound from '../components/TrackNotFound'
import TrackProgress from '../components/TrackProgress'
import TrackStatus from '../components/TrackStatus'
import TrackUpdates from '../components/TrackUpdates'
import { localPhone, lookupCopy, phoneMatches, trackingFor } from '../data/tracking'
import { useOrders } from '../orders/orders'

// /track-order?order=HC-10482. Without the parameter it shows the visitor's most recent order
// (there is no sign-in yet, so every visitor is treated as signed in).
function TrackOrder() {
  const { orders, getOrder } = useOrders()
  const [params, setParams] = useSearchParams()
  const orderRef = useRef(null)
  // The phone number typed into the form stays out of the URL; it is checked against the order it was sent with.
  const [lookup, setLookup] = useState(null)

  const requested = params.get('order')?.trim() ?? ''
  const found = requested ? getOrder(requested) : orders[0]
  const phone = lookup && lookup.order === requested.toUpperCase() ? lookup.phone : ''
  const order = found && (!phone || phoneMatches(found, phone)) ? found : undefined
  const tracking = order && trackingFor(order)
  const missing = Boolean(requested) && !order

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

        {!missing && !order && <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">{lookupCopy.empty}</p>}

        {order && (
          <div className="flex flex-col gap-5 lg:gap-3 xl:grid xl:grid-cols-[minmax(0,1fr)_440px] xl:items-start">
            {tracking.live ? (
              <TrackMap order={order} tracking={tracking} />
            ) : (
              <div className="flex flex-col gap-5 lg:items-start lg:rounded-[14px] lg:bg-[#f5f5f5] lg:p-6">
                <TrackStatus order={order} tracking={tracking} />
                <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:max-w-[520px] lg:text-[15px]">{tracking.message}</p>
                <Link
                  to={`/orders/${order.id}`}
                  className="flex items-center justify-center rounded-[10px] border border-line bg-white px-5 py-4 text-[15px] leading-[normal] font-semibold text-[#111] transition-colors hover:border-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]"
                >
                  View order
                </Link>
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
