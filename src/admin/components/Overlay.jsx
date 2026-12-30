import { createPortal } from 'react-dom'

// A menu, panel or drawer over the dimmed page; clicking the dimmed part closes it.
// Rendered on <body> so it sits above the sidebar and top bar wherever it was opened from.
function Overlay({ onClose, children }) {
  return createPortal(
    <div className="leading-[normal]">
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-black/20" />
      {children}
    </div>,
    document.body,
  )
}

export default Overlay
