import { focusRing } from './styles'

// Small on/off choice (filter chips in drawers and dialogs): filled when selected.
function Chip({ selected = false, onClick, children }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-[10px] border px-3 py-[7px] text-[13px] font-semibold whitespace-nowrap transition-colors ${focusRing} ${selected ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:bg-[#f6f5f3]'}`}
    >
      {children}
    </button>
  )
}

export default Chip
