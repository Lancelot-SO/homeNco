import chatIcon from '../assets/icons/chat-white-18.svg'
import phoneIcon from '../assets/icons/track-phone-18.svg'
import Icon from '../../../shared/components/Icon'
import TrackStatus from './TrackStatus'

const digits = (value = '') => String(value).replace(/\D/g, '')
const initials = (name) => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()

// Shown while the order is out for delivery: where it has got to, and the rider the shop gave it to, with
// ways to reach them when the shop has their number. There is no live map: riders are not tracked.
function TrackMap({ order, tracking }) {
  const rider = order.rider?.name ? order.rider : null
  const phone = digits(rider?.phone)
  const firstName = rider?.name.split(' ')[0]
  return (
    <div className="flex flex-col gap-5">
      <TrackStatus order={order} tracking={tracking} />
      {rider && (
        <section aria-label="Your rider" className="flex items-center gap-3 rounded-[14px] border border-line p-[14px] lg:gap-[14px] lg:p-4">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[14px] font-semibold text-[#111] lg:size-[52px]">
            {initials(rider.name)}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-[15px] leading-[1.45] font-semibold text-[#111]">{rider.name} · your rider</p>
            <p className="text-[13px] leading-[1.45] text-[#6b6b6b]">{rider.vehicle || `Delivering to ${tracking.place}`}</p>
          </div>
          {phone && (
            <>
              <a
                href={`tel:+${phone.startsWith('0') ? `233${phone.slice(1)}` : phone}`}
                aria-label={`Call ${firstName}`}
                className="flex shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#f5f5f5] px-[14px] py-2.5 text-[13px] leading-[normal] font-medium text-[#111] transition-colors hover:bg-line"
              >
                <Icon src={phoneIcon} className="hidden lg:block" />
                Call
              </a>
              <a
                href={`https://wa.me/${phone.startsWith('0') ? `233${phone.slice(1)}` : phone}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Message ${firstName} on WhatsApp`}
                className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#128c4d] transition-colors hover:bg-[#0f7641]"
              >
                <Icon src={chatIcon} />
              </a>
            </>
          )}
        </section>
      )}
    </div>
  )
}

export default TrackMap
