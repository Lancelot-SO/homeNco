import { Link } from 'react-router'
import { focusRing } from './styles'

// Underlined page tabs with optional counts: [{ id, label, count?, to? }].
// A tab with `to` is a link to another screen; the rest call `onChange(id)`.
function Tabs({ tabs, active, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex gap-6 overflow-x-auto border-b border-[#e7e5e1] [scrollbar-width:none]">
      {tabs.map((tab) => {
        const current = tab.id === active
        const classes = `-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-3 text-[14px] whitespace-nowrap ${focusRing} ${current ? 'border-brand font-semibold text-[#1f1d1a]' : 'border-transparent font-medium text-[#5b5853] hover:text-[#1f1d1a]'}`
        const content = (
          <>
            {tab.label}
            {tab.count != null && <span className={`rounded-full px-[7px] py-px text-[11px] font-semibold ${current ? 'bg-brand text-white' : 'bg-[#efeeeb] text-[#5b5853]'}`}>{tab.count}</span>}
          </>
        )
        return tab.to ? (
          <Link key={tab.id} to={tab.to} aria-current={current ? 'page' : undefined} className={classes}>
            {content}
          </Link>
        ) : (
          <button key={tab.id} type="button" aria-pressed={current} onClick={() => onChange(tab.id)} className={classes}>
            {content}
          </button>
        )
      })}
    </div>
  )
}

export default Tabs
