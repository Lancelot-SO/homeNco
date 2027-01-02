import chatIcon from '../assets/icons/order-chat-white-14.svg'
import familyPhoto from '../assets/images/order-referral.png'
import { useReferrals } from '../account/referrals'
import { referralLink, referralProgram } from '../data/account'
import Icon from '../../../shared/components/Icon'
import { secondaryButton } from './overlayStyles'

// "Give GHS 50, get GHS 50": opens WhatsApp with a ready-made message carrying the shopper's referral link.
// Shown to signed-in shoppers while the programme is on.
function OrderReferral() {
  const { code } = useReferrals()
  const referral = referralProgram()
  if (!code || !referral.on) return null
  const shareLink = `https://wa.me/?text=${encodeURIComponent(`${referral.message} ${window.location.protocol}//${referralLink(code)}`)}`
  return (
    <section aria-labelledby="order-referral-title" className="relative flex flex-col gap-2 overflow-hidden rounded-[12px] border border-line p-4 lg:block lg:h-[240px] lg:rounded-[14px] lg:border-0 lg:p-0">
      <img src={familyPhoto} alt="" loading="lazy" className="absolute inset-0 hidden size-full object-cover lg:block" />
      <div className="relative flex flex-col gap-2 lg:absolute lg:top-[107px] lg:left-[14px] lg:items-start lg:gap-1.5 lg:rounded-[14px] lg:border lg:border-[#e7e5e1] lg:bg-white lg:px-[18px] lg:py-4">
        <p className="hidden text-[12px] leading-[1.4] text-[#5b5853] lg:block">Share the love</p>
        <h2 id="order-referral-title" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[20px] lg:leading-none lg:font-bold lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
          {referral.title}
        </h2>
        <p className="text-[14px] leading-[1.45] text-[#4a4a4a] lg:hidden">{referral.shareText}</p>
        <a href={shareLink} target="_blank" rel="noreferrer" className={`${secondaryButton} w-full lg:hidden`}>
          Share on WhatsApp
        </a>
        <a
          href={shareLink}
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 rounded-[10px] bg-[#128c4d] py-2 pr-4 pl-[14px] text-[14px] leading-[1.4] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#0f7641] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex"
        >
          <Icon src={chatIcon} />
          Share on WhatsApp
        </a>
      </div>
    </section>
  )
}

export default OrderReferral
