import { useId } from 'react'
import closeIcon from '../assets/icons/close-20.svg'
import Overlay from './Overlay'
import { focusRing } from './styles'
import { useDismiss } from './useDismiss'

// Centred dialog over the dimmed page. `width` is a max-width class (the designs use 500–540px).
// Put the action buttons last in `children`, in a `<ModalActions>`.
function Modal({ title, subtitle, onClose, width = 'max-w-[500px]', children }) {
  const titleId = useId()
  useDismiss(onClose, { lockScroll: true })
  return (
    <Overlay onClose={onClose}>
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={`pointer-events-auto flex max-h-full w-full flex-col gap-5 overflow-y-auto rounded-[20px] bg-white p-7 shadow-[0_16px_48px_0_#00000029] ${width}`}>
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
        </div>
      </div>
    </Overlay>
  )
}

// Row of equal-width buttons at the bottom of a Modal or Drawer.
export function ModalActions({ children }) {
  return <div className="flex gap-2.5 *:min-w-0 *:flex-1">{children}</div>
}

// "Label ........ value" line used for summaries inside dialogs.
export function ModalRow({ label, tone = 'text-[#111]', children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-0.5 text-[13px]">
      <span className="text-[#4a4a4a]">{label}</span>
      <span className={`text-right font-medium ${tone}`}>{children}</span>
    </div>
  )
}

export default Modal
