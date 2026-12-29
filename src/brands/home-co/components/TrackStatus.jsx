import { Link } from 'react-router'
import statusDot from '../assets/icons/track-status-dot-8.svg'
import Icon from '../../../shared/components/Icon'

// Status summary: a dark card on mobile, a white card (laid over the map) on desktop.
function TrackStatus({ order, tracking, className = '' }) {
  const [lead, rest] = tracking.headline
  return (
    <section
      aria-label="Order status"
      className={`flex flex-col gap-1.5 rounded-[14px] bg-[#111] p-5 text-white lg:border lg:border-[#e7e5e1] lg:bg-white lg:pt-4 lg:pr-[22px] lg:pb-[18px] lg:pl-5 lg:text-[#1f1d1a] ${className}`}
    >
      <p className="flex items-center gap-1.5 text-[13px] leading-[1.45] font-medium lg:text-[14px] lg:leading-[1.4]">
        {tracking.live && <Icon src={statusDot} className="hidden lg:block" />}
        {tracking.label}
      </p>
      <p className="text-[26px] leading-[1.15] font-semibold tracking-[-0.015em] lg:text-[30px] lg:leading-none lg:font-bold lg:tracking-[-0.02em] lg:whitespace-nowrap">
        {lead}
        {rest && (
          <>
            <span className="lg:hidden">, </span>
            <span className="lg:block">{rest}</span>
          </>
        )}
      </p>
      <p className="text-[13px] leading-[1.45] text-[#c4c4c4] lg:text-[12px] lg:leading-[1.4] lg:text-[#5b5853]">
        <Link to={`/orders/${order.id}`} aria-label={`View order ${order.id}`} className="underline-offset-2 hover:underline">
          {order.id}
        </Link>
        {` · ${tracking.meta}`}
      </p>
    </section>
  )
}

export default TrackStatus
