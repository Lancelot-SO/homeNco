import { Link } from 'react-router'
import { card, focusRing } from '../styles'

const tones = { success: 'text-[#027a48]', danger: 'text-[#a80000]', muted: 'text-[#6b6b6b]' }

// Figure at the top of a page: { label, value, note, tone, to? }. `layout="inline"` puts the note beside a large value
// (the list pages); `layout="stacked"` puts it underneath (the sub-pages). With `to` the whole card is a link.
function StatCard({ stat, layout = 'inline' }) {
  const inline = layout === 'inline'
  const classes = `${card} flex min-w-0 flex-col ${inline ? 'gap-[14px] px-5 py-[18px]' : 'gap-1.5 p-5'}`
  const note = <span className={`text-[12px] font-medium ${tones[stat.tone]}`}>{stat.note}</span>
  const content = inline ? (
    <>
      <span className="text-[14px] font-medium text-[#4a4a4a]">{stat.label}</span>
      <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="text-[30px] font-semibold text-[#111]">{stat.value}</span>
        {note}
      </span>
    </>
  ) : (
    <>
      <span className="text-[13px] font-medium text-[#4a4a4a]">{stat.label}</span>
      <span className="text-[26px] font-semibold text-[#111]">{stat.value}</span>
      {note}
    </>
  )
  return stat.to ? (
    <Link to={stat.to} className={`${classes} transition-colors hover:bg-[#fbfaf9] ${focusRing}`}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  )
}

export default StatCard
