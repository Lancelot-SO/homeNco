import { useId } from 'react'
import closeIcon from '../assets/icons/close-20.svg'
import Overlay from './Overlay'
import { focusRing } from './styles'
import { useDismiss } from './useDismiss'

// Panel that slides over the right edge of the page (filters, notifications, quick edits).
// `width` is a width class; the designs use 420–460px.
function Drawer({ title, subtitle, onClose, width = 'w-[420px]', children }) {
  const titleId = useId()
  useDismiss(onClose, { lockScroll: true })
  return (
    <Overlay onClose={onClose}>
      <aside role="dialog" aria-modal="true" aria-labelledby={titleId} className={`fixed inset-y-0 right-0 z-50 flex ${width} max-w-full flex-col gap-5 overflow-y-auto bg-white p-7 shadow-[0_16px_48px_0_#00000029]`}>
        <div className="flex items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id={titleId} className="text-[20px] font-semibold text-[#111]">
              {title}
            </h2>
            {subtitle && <p className="text-[13px] text-[#4a4a4a]">{subtitle}</p>}
          </div>
          <button type="button" autoFocus onClick={onClose} aria-label="Close" className={`shrink-0 rounded-[4px] ${focusRing}`}>
            <img src={closeIcon} alt="" />
          </button>
        </div>
        {children}
      </aside>
    </Overlay>
  )
}

export default Drawer
