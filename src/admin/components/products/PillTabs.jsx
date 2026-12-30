import { focusRing } from '../styles'

// Row of pill-shaped tabs (store pickers, review queues): [{ id, label, count? }]. The filled one is showing.
function PillTabs({ tabs, active, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {tabs.map((tab) => {
        const current = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={current}
            onClick={() => onChange(tab.id)}
            className={`flex items-center gap-1.5 rounded-[10px] border px-[14px] py-[7px] text-[13px] font-semibold whitespace-nowrap transition-colors ${focusRing} ${current ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:bg-[#f6f5f3]'}`}
          >
            {tab.label}
            {tab.count != null && <span className={`text-[12px] ${current ? 'text-[#b3b3b3]' : 'text-[#6b6b6b]'}`}>{tab.count}</span>}
          </button>
        )
      })}
    </div>
  )
}

export default PillTabs
