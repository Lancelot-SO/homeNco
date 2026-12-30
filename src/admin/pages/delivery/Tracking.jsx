import { useState } from 'react'
import { useSearchParams } from 'react-router'
import chatIcon from '../../assets/delivery/chat-16.svg'
import phoneIcon from '../../assets/delivery/phone-16.svg'
import shareIcon from '../../assets/delivery/share-16.svg'
import stopIcon from '../../assets/delivery/stop-14.svg'
import mapImage from '../../assets/delivery/tracking-map.png'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import { squarePill } from '../../components/delivery/listTable'
import { card, focusRing } from '../../components/styles'
import { internationalPhone, mapSize, mapStops, trackedRiders } from '../../data/delivery'

// Pins sit at the same spot on the picture whatever size the map is drawn at.
const place = ({ x, y }) => ({ left: `${(x / mapSize.width) * 100}%`, top: `${(y / mapSize.height) * 100}%` })

function Tracking() {
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState('')
  // Orders and Riders link here with ?order=HC-… or ?rider=…; otherwise the first rider on the road is picked.
  const selected = trackedRiders.find((rider) => rider.id === params.get('rider')) ?? trackedRiders.find((rider) => rider.order && rider.order === params.get('order')) ?? trackedRiders[0]

  const select = (id) => {
    setParams({ rider: id }, { replace: true })
    setNotice('')
  }

  const share = async () => {
    if (!selected.order) return setNotice(`${selected.name} has not left the hub yet, so there is no link to share.`)
    const link = `${window.location.origin}/track-order?order=${selected.order}`
    try {
      await navigator.clipboard.writeText(link)
      return setNotice(`Tracking link for ${selected.order} copied. Paste it into WhatsApp for the customer.`)
    } catch {
      // Clipboard access can be refused; show the link so it can be copied by hand.
      return setNotice(`Tracking link for ${selected.order}: ${link}`)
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
        Where every rider is right now. Updates every 30 seconds.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium break-words text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="relative aspect-[760/620] w-full max-w-[760px] min-w-0 shrink overflow-hidden rounded-[18px] border border-line lg:flex-1">
          <img src={mapImage} alt="Map of Accra showing where each rider is" className="absolute inset-0 size-full object-cover" />
          {mapStops.map((stop) => (
            <img key={`${stop.x}-${stop.y}`} src={stopIcon} alt="" style={place(stop)} className="absolute -translate-x-1/2 -translate-y-1/2" />
          ))}
          {trackedRiders.map((rider) => (
            <button
              key={rider.id}
              type="button"
              aria-pressed={rider.id === selected.id}
              aria-label={`${rider.name}, ${rider.status}`}
              onClick={() => select(rider.id)}
              style={place(rider.pin)}
              className={`absolute flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white text-[11px] font-semibold text-white ${focusRing} ${rider.moving ? 'bg-brand' : 'bg-[#6b6b6b]'} ${rider.id === selected.id ? 'z-10 shadow-[0_0_0_3px_#3d1505]' : ''}`}
            >
              {rider.initials}
            </button>
          ))}
        </div>
        <ul className="flex w-full flex-col gap-3 lg:w-[340px] lg:shrink-0">
          {trackedRiders.map((rider) => {
            const current = rider.id === selected.id
            return (
              <li key={rider.id} className={`${card} relative flex flex-col items-start gap-2 p-4 ${current ? 'border-brand' : ''}`}>
                <div className="flex w-full items-center justify-between gap-3">
                  <h2 className="min-w-0 truncate text-[14px] font-semibold text-[#111]">
                    {/* The name's button covers the card, so clicking anywhere on it picks the rider. */}
                    <button type="button" aria-pressed={current} onClick={() => select(rider.id)} className={`rounded-[4px] after:absolute after:inset-0 after:rounded-[18px] ${focusRing}`}>
                      {rider.name}
                    </button>
                  </h2>
                  <StatusPill tone={rider.tone} className={squarePill}>
                    {rider.status}
                  </StatusPill>
                </div>
                <p className="text-[12px] text-[#6b6b6b]">{rider.place}</p>
                <p className="text-[13px] font-medium text-[#111]">{rider.job}</p>
                <p className="text-[12px] text-[#4a4a4a]">{rider.eta}</p>
                <div className="relative z-10 flex flex-wrap gap-2">
                  <Button variant="secondary" icon={phoneIcon} href={`tel:+${internationalPhone(rider.phone)}`} aria-label={`Call ${rider.name}`}>
                    Call
                  </Button>
                  <Button variant="secondary" icon={chatIcon} href={`https://wa.me/${internationalPhone(rider.phone)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${rider.name}`}>
                    WhatsApp
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}

export default Tracking
