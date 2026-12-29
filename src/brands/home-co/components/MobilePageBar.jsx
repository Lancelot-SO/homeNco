import { useNavigate } from 'react-router'
import arrowLeft from '../assets/icons/m-arrow-left-ink-18.svg'
import Icon from '../../../shared/components/Icon'

// Mobile-only title bar with a back button, shown under the header on inner pages.
// `backTo` sends the back button to a fixed route instead of the previous page.
function MobilePageBar({ title, backTo }) {
  const navigate = useNavigate()
  return (
    <div className="flex items-center justify-between px-4 pt-[14px] pb-2.5 lg:hidden">
      <button
        type="button"
        aria-label="Go back"
        onClick={() => navigate(backTo ?? -1)}
        className="flex size-[38px] items-center justify-center rounded-[10px] bg-[#f5f5f5] transition-colors hover:bg-line"
      >
        <Icon src={arrowLeft} />
      </button>
      <p className="text-[15px] leading-[1.35] font-semibold text-[#1f1d1a]">{title}</p>
      <span className="w-[38px]" />
    </div>
  )
}

export default MobilePageBar
