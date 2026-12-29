import { useEffect, useRef } from 'react'

const focusable = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

// Modal shell: a bottom sheet on mobile, a centred modal from `lg`.
// Mount it only while open; it traps focus, closes on Escape or a scrim click,
// locks page scroll and hands focus back to the opener when it unmounts.
function Dialog({ onClose, labelledBy, label, className = '', children }) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const opener = document.activeElement
    const panel = panelRef.current
    panel.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const items = [...panel.querySelectorAll(focusable)].filter((item) => item.offsetParent !== null)
      if (items.length === 0) {
        event.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || !panel.contains(active) || active === panel)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    // Keep the page from scrolling (or shifting when the scrollbar goes) behind the dialog.
    const { body, documentElement } = document
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
    const scrollbar = window.innerWidth - documentElement.clientWidth
    body.style.overflow = 'hidden'
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      body.style.overflow = previous.overflow
      body.style.paddingRight = previous.paddingRight
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center lg:items-center lg:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-[#111]/45 lg:bg-[#111]/40" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-label={label}
        tabIndex={-1}
        className={`relative max-h-[calc(100dvh-24px)] w-full overflow-y-auto bg-white outline-none lg:max-h-[calc(100dvh-48px)] lg:rounded-[14px] lg:shadow-[0_24px_60px_0_#0000002e] ${className}`}
      >
        {children}
      </div>
    </div>
  )
}

// The drag handle drawn at the top of the mobile sheets.
export function Grabber() {
  return (
    <div aria-hidden="true" className="flex w-full justify-center lg:hidden">
      <div className="h-1 w-10 rounded-[4px] bg-line" />
    </div>
  )
}

export default Dialog
