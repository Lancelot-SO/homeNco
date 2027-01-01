import { useState } from 'react'
import { useSearchParams } from 'react-router'
import chatIcon from '../../assets/delivery/chat-16.svg'
import phoneIcon from '../../assets/delivery/phone-16.svg'
import shareIcon from '../../assets/delivery/share-16.svg'
import mapImage from '../../assets/delivery/tracking-map.png'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { squarePill } from '../../components/delivery/listTable'
import { card, focusRing } from '../../components/styles'
import { internationalPhone, riderStatuses, ridersToday } from '../../data/delivery'
import { useRiders } from '../../data/ridersStore'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

// Who is on the road and with which orders, worked out from the orders each rider was given. Riders' phones
// do not report where they are, so the map is a picture of the delivery area with no pins on it.
function Tracking() {
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState('')
  const { storeId } = useAdmin()
  const { riders: stored, loading } = useRiders()
  const { orders: allOrders } = useOrders()
  const orders = allOrders.filter((order) => order.store === storeId)
  // Riders working today, those on the road first.
  const riders = ridersToday(stored, orders)
    .filter((rider) => rider.status !== 'off')
    .sort((a, b) => b.orders.length - a.orders.length)
  // Orders and Riders link here with ?order=HC-… or ?rider=…; otherwise the first rider on the road is picked.
  const selected = riders.find((rider) => rider.id === params.get('rider')) ?? riders.find((rider) => rider.orders.includes(params.get('order'))) ?? riders[0]
  const customerOf = (id) => orders.find((order) => order.id === id)?.customer.name

  const select = (id) => {
    setParams({ rider: id }, { replace: true })
    setNotice('')
  }

  const share = async () => {
    if (!selected) return setNotice('No rider is working today, so there is no link to share.')
    const order = selected.orders.includes(params.get('order')) ? params.get('order') : selected.orders[0]
    if (!order) return setNotice(`${selected.name} has no order on the road, so there is no link to share.`)
    const link = `${window.location.origin}/track-order?order=${order}`
    try {
      await navigator.clipboard.writeText(link)
      return setNotice(`Tracking link for ${order} copied. Paste it into WhatsApp for the customer.`)
    } catch {
      // Clipboard access can be refused; show the link so it can be copied by hand.
      return setNotice(`Tracking link for ${order}: ${link}`)
    }
  }

  return (
    <>
      <PageHeader
        title="Live tracking"
        actions={
          <Button variant="secondary" icon={shareIcon} onClick={share}>
            Share link with customer
          </Button>
        }
      >
        Who is on the road and which orders they carry.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium break-words text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="relative aspect-[760/620] w-full max-w-[760px] min-w-0 shrink overflow-hidden rounded-[18px] border border-line lg:flex-1">
          <img src={mapImage} alt="Map of Accra" className="absolute inset-0 size-full object-cover" />
          <p className="absolute inset-x-4 bottom-4 rounded-[12px] bg-white/95 px-4 py-3 text-[13px] text-[#4a4a4a] shadow-[0_2px_10px_rgba(0,0,0,0.12)]">Riders’ phones don’t share their location yet, so the map shows no pins. Call or WhatsApp a rider to ask where they are.</p>
        </div>
        <ul className="flex w-full flex-col gap-3 lg:w-[340px] lg:shrink-0">
          {riders.map((rider) => {
            const current = rider.id === selected.id
            const status = riderStatuses[rider.status]
            return (
              <li key={rider.id} className={`${card} relative flex flex-col items-start gap-2 p-4 ${current ? 'border-brand' : ''}`}>
                <div className="flex w-full items-center justify-between gap-3">
                  <h2 className="min-w-0 truncate text-[14px] font-semibold text-[#111]">
                    {/* The name's button covers the card, so clicking anywhere on it picks the rider. */}
                    <button type="button" aria-pressed={current} onClick={() => select(rider.id)} className={`rounded-[4px] after:absolute after:inset-0 after:rounded-[18px] ${focusRing}`}>
                      {rider.name}
                    </button>
                  </h2>
                  <StatusPill tone={status.tone} className={squarePill}>
                    {status.label}
                  </StatusPill>
                </div>
                <p className="text-[12px] text-[#6b6b6b]">{rider.zone || rider.vehicle || 'No area set'}</p>
                {rider.orders.length ? (
                  rider.orders.map((id) => (
                    <p key={id} className="text-[13px] font-medium text-[#111]">
                      {[id, customerOf(id)].filter(Boolean).join(' · ')}
                    </p>
                  ))
                ) : (
                  <p className="text-[13px] font-medium text-[#111]">{rider.run.join(' · ')}</p>
                )}
                {rider.eta && <p className="text-[12px] text-[#4a4a4a]">{rider.eta}</p>}
                {rider.phone && (
                  <div className="relative z-10 flex flex-wrap gap-2">
                    <Button variant="secondary" icon={phoneIcon} href={`tel:+${internationalPhone(rider.phone)}`} aria-label={`Call ${rider.name}`}>
                      Call
                    </Button>
                    <Button variant="secondary" icon={chatIcon} href={`https://wa.me/${internationalPhone(rider.phone)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${rider.name}`}>
                      WhatsApp
                    </Button>
                  </div>
                )}
              </li>
            )
          })}
          {riders.length === 0 && <li className={`${card} p-4 text-[13px] text-[#5b5853]`}>{loading ? 'Loading…' : 'No riders are working today. Add riders under Delivery → Riders.'}</li>}
        </ul>
      </div>
    </>
  )
}

export default Tracking
