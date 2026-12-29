import dotCurrent from '../assets/icons/order-m-dot-current-12.svg'
import dotDone from '../assets/icons/payment-dot-done-12.svg'
import markCurrent from '../assets/icons/track-update-current-30.svg'
import markDone from '../assets/icons/track-update-done-26.svg'
import Icon from '../../../shared/components/Icon'

const marks = { current: { src: markCurrent, mobileSrc: dotCurrent }, done: { src: markDone, mobileSrc: dotDone } }

// What has happened to the order so far, newest first.
function TrackUpdates({ updates, className = '' }) {
  return (
    <section aria-labelledby="track-updates-title" className={`flex flex-col gap-[14px] lg:gap-0 lg:rounded-[14px] lg:border lg:border-[#e7e5e1] lg:bg-white lg:p-6 ${className}`}>
      <h2 id="track-updates-title" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[24px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
        Updates
      </h2>
      <ol className="flex flex-col gap-[14px] lg:gap-0">
        {updates.map((update) => (
          <li key={update.id} className="flex items-start gap-3 lg:gap-4">
            <Icon {...marks[update.state]} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:gap-[3px] lg:pt-[22px]">
              {update.time && <p className="hidden text-[12px] leading-[1.4] text-[#5b5853] lg:block">{update.time}</p>}
              <p className="text-[15px] leading-[1.45] font-medium text-[#111] lg:leading-[1.35] lg:font-semibold lg:text-[#1f1d1a]">{update.title}</p>
              <p className="text-[13px] leading-[1.45] text-[#6b6b6b] lg:max-w-[320px] lg:text-[#5b5853]">
                {update.time && <span className="lg:hidden">{update.time} · </span>}
                {update.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TrackUpdates
