import chatIcon from '../assets/icons/order-chat-white-14.svg'
import { support, supportLink } from '../data/tracking'
import Icon from '../../../shared/components/Icon'

// "Problem with this order?" card with the shop's WhatsApp number.
function TrackHelp({ orderId, className = '' }) {
  return (
    <section aria-labelledby="track-help-title" className={`flex flex-col gap-2 rounded-[12px] border border-line bg-white p-4 lg:gap-2.5 lg:px-6 lg:py-[22px] ${className}`}>
      <h2 id="track-help-title" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[20px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
        {support.title}
      </h2>
      <p className="text-[14px] leading-[1.45] text-[#4a4a4a] lg:max-w-[380px] lg:text-[13px] lg:text-[#5b5853]">{support.text}</p>
      <a
        href={supportLink(orderId)}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:self-start lg:bg-[#128c4d] lg:py-2.5 lg:pr-[18px] lg:pl-4 lg:text-[14px] lg:leading-[1.4] lg:font-medium lg:hover:bg-[#0f7641]"
      >
        <Icon src={chatIcon} className="hidden lg:block" />
        {support.label}
      </a>
    </section>
  )
}

export default TrackHelp
