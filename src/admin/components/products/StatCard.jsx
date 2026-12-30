import { Link } from 'react-router'
import { card, focusRing } from '../styles'

const tones = { success: 'text-[#027a48]', danger: 'text-[#a80000]', muted: 'text-[#6b6b6b]' }

// Headline number above the Products and Inventory lists. With `to`, the label links to where the number comes from.
function StatCard({ label, value, note, tone = 'success', to }) {
  return (
    <div className={`${card} flex min-w-0 flex-col gap-[14px] px-5 py-[18px]`}>
      {to ? (
        <Link to={to} className={`self-start rounded-[4px] text-[14px] font-medium text-[#4a4a4a] hover:underline ${focusRing}`}>
          {label}
        </Link>
      ) : (
        <p className="text-[14px] font-medium text-[#4a4a4a]">{label}</p>
      )}
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <p className="text-[30px] font-semibold whitespace-nowrap text-[#111]">{value}</p>
        <p className={`text-[12px] font-medium ${tones[tone]}`}>{note}</p>
      </div>
    </div>
  )
}

export default StatCard
