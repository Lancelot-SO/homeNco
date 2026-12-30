import { useId } from 'react'
import closeIcon from '../assets/icons/close-20.svg'
import Overlay from './Overlay'
import { focusRing } from './styles'
import { useDismiss } from './useDismiss'

// Dialog that rises from the bottom of a phone screen, over the tab bar. Closes on Escape, the dimmed page
// or its close button. Put the main button last in `children`.
function BottomSheet({ title, subtitle, onClose, children }) {
  const titleId = useId()
  useDismiss(onClose, { lockScroll: true })
  return (
    <Overlay onClose={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(100dvh-48px)] flex-col items-stretch gap-[14px] overflow-y-auto rounded-t-[20px] bg-white px-5 pt-2.5 pb-[max(28px,env(safe-area-inset-bottom))]">
        <span aria-hidden="true" className="h-1 w-10 shrink-0 rounded-[2px] bg-line" />
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h2 id={titleId} className="text-[18px] font-semibold text-[#111]">
              {title}
            </h2>
            {subtitle && <p className="text-[12px] text-[#4a4a4a]">{subtitle}</p>}
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Close" className={`shrink-0 rounded-[4px] ${focusRing}`}>
            <img src={closeIcon} alt="" />
          </button>
        </div>
        {children}
      </div>
    </Overlay>
  )
}

export default BottomSheet
