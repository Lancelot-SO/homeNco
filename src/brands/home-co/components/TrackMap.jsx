import chatIcon from '../assets/icons/chat-white-18.svg'
import destinationDot from '../assets/icons/track-map-destination-16.svg'
import pinIcon from '../assets/icons/track-map-pin-16.svg'
import riderDot from '../assets/icons/track-map-rider-18.svg'
import startDot from '../assets/icons/track-map-start-12.svg'
import phoneIcon from '../assets/icons/track-phone-18.svg'
import routeTravelled from '../assets/icons/track-route-travelled.svg'
import route from '../assets/icons/track-route.svg'
import truckIcon from '../assets/icons/track-truck-gold-16.svg'
import { liveMap, rider } from '../data/tracking'
import Icon from '../../../shared/components/Icon'
import TrackStatus from './TrackStatus'

const pin = 'absolute flex items-center gap-2 rounded-[10px] bg-brand py-2 pr-[14px] pl-2.5 text-[14px] leading-[1.4] font-medium whitespace-nowrap text-white'

// Live view while the rider is on the way. Mobile stacks status, map and rider; on desktop the
// status and rider cards sit on top of the map. The map is a static picture from the design.
function TrackMap({ order, tracking }) {
  const alt = `Map: ${rider.firstName} is about ${rider.eta} away from ${tracking.place}`
  return (
    <div className="flex flex-col gap-5 lg:relative lg:block lg:h-[620px] lg:overflow-hidden lg:rounded-[14px] lg:bg-line">
      <TrackStatus order={order} tracking={tracking} className="lg:absolute lg:top-6 lg:left-6 lg:z-10" />

      <img src={liveMap.mobile} alt={alt} className="h-[220px] w-full rounded-[14px] bg-line object-cover lg:hidden" />

      {/* Drawn at the design's size from the top-left corner so the route stays on its roads; a narrower box crops the right. */}
      <div className="absolute inset-0 hidden lg:block">
        <img src={liveMap.desktop} alt={alt} className="absolute top-1/2 left-0 h-auto w-[1164px] max-w-none min-w-full -translate-y-1/2" />
        <img src={route} alt="" className="absolute top-[125.4px] left-[329px] max-w-none" />
        <img src={routeTravelled} alt="" className="absolute top-[245.7px] left-[89px] max-w-none" />
        <Icon src={startDot} className="absolute top-[344px] left-[84px]" />
        <Icon src={riderDot} className="absolute top-[239px] left-[321px]" />
        <Icon src={destinationDot} className="absolute top-[142px] left-[692px]" />
        <p className={`${pin} top-[196px] left-[267.5px]`}>
          <Icon src={truckIcon} />
          {rider.firstName} · {rider.eta}
        </p>
        <p className={`${pin} top-[166px] right-0 max-w-[280px]`}>
          <Icon src={pinIcon} />
          <span className="truncate">You · {tracking.place}</span>
        </p>
      </div>

      <section
        aria-label="Your rider"
        className="flex items-center gap-3 rounded-[14px] border border-line p-[14px] lg:absolute lg:top-[518px] lg:left-6 lg:gap-[14px] lg:border-[#e7e5e1] lg:bg-white lg:p-3"
      >
        <img src={rider.photoMobile} alt="" className="size-11 shrink-0 rounded-full bg-line object-cover lg:hidden" />
        <img src={rider.photo} alt="" className="hidden size-[52px] shrink-0 lg:block" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:flex-none lg:whitespace-nowrap">
          <p className="text-[15px] leading-[1.45] font-semibold text-[#111] lg:leading-[1.35] lg:text-[#1f1d1a]">{rider.name} · your rider</p>
          <p className="text-[13px] leading-[1.45] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#5b5853]">
            {rider.vehicle} · <span aria-hidden>★</span>
            <span className="sr-only">rated</span> {rider.rating}
          </p>
        </div>
        <a
          href={`tel:${rider.phone}`}
          aria-label={`Call ${rider.firstName}`}
          className="flex shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5] px-[14px] py-2 text-[13px] leading-[normal] font-medium text-[#111] transition-colors hover:bg-line lg:size-[42px] lg:bg-white lg:p-0 lg:hover:bg-[#f5f5f5]"
        >
          <span className="lg:hidden">Call</span>
          <Icon src={phoneIcon} className="hidden lg:block" />
        </a>
        <a
          href={`https://wa.me/${rider.whatsapp}`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Message ${rider.firstName} on WhatsApp`}
          className="hidden size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#128c4d] transition-colors hover:bg-[#0f7641] lg:flex"
        >
          <Icon src={chatIcon} />
        </a>
      </section>
    </div>
  )
}

export default TrackMap
