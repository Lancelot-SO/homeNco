import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import check from '../assets/icons/contact-check-white-25.svg'
import mobileCheck from '../assets/icons/contact-m-check-white-21.svg'
import { sentCopy, whatsAppLink } from '../data/contact'
import Icon from '../../../shared/components/Icon'

const action =
  'flex w-full items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:w-auto lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'

// 6.3 Message sent: replaces the form inside its card.
// `fresh` (just submitted) lets the browser scroll the confirmation into view; the `?sent=1` preview stays put.
function ContactSent({ result, fresh = false, onAgain }) {
  const titleRef = useRef(null)
  useEffect(() => titleRef.current?.focus({ preventScroll: !fresh }), [fresh])

  const chat = whatsAppLink(`Hello HOME & CO., I sent a message (reference ${result.reference}).`)
  return (
    <div role="status" className="flex flex-col items-start gap-3 lg:gap-[14px] lg:p-2">
      <span className="flex size-12 items-center justify-center rounded-[10px] bg-[#027a48] lg:size-14 lg:rounded-full">
        <Icon src={check} mobileSrc={mobileCheck} />
      </span>
      <h2 ref={titleRef} tabIndex={-1} className="text-[22px] leading-[1.5] font-semibold text-[#111] outline-none lg:text-[28px] lg:leading-[1.1] lg:tracking-[-0.02em]">
        {sentCopy.title(result.name)}
      </h2>
      <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:hidden">{sentCopy.mobileText}</p>
      <p className="hidden max-w-[560px] text-[15px] leading-[1.5] break-words text-[#4a4a4a] lg:block">{sentCopy.text(result)}</p>
      <p className="flex gap-2 rounded-[10px] border border-line bg-white p-3 text-[12px] leading-[1.5] whitespace-nowrap lg:gap-2.5 lg:p-[14px] lg:text-[13px]">
        <span className="text-[#6b6b6b]">{sentCopy.referenceLabel}</span>
        <span className="font-semibold text-[#111]">{result.reference}</span>
      </p>
      <div className="flex w-full flex-col gap-3 lg:w-auto lg:flex-row lg:gap-2.5">
        <Link to={sentCopy.back.to} className={`${action} bg-brand text-white hover:bg-[#5a2410]`}>
          {sentCopy.back.label}
        </Link>
        <a href={chat} target="_blank" rel="noreferrer" className={`${action} border border-line bg-white text-[#111] hover:bg-[#f5f5f5]`}>
          {sentCopy.whatsapp}
        </a>
      </div>
      <button type="button" onClick={onAgain} className="self-center text-[13px] leading-[1.5] font-medium text-[#111] underline underline-offset-2 hover:text-brand lg:self-start">
        {sentCopy.again}
      </button>
    </div>
  )
}

export default ContactSent
