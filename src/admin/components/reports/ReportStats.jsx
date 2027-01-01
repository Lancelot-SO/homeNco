import { card } from '../styles'

// Row of headline figures on the detailed reports: [{ label, value, note?, muted? }].
// `muted` notes describe the figure ("of orders"); the others are changes, shown in green.
function ReportStats({ stats }) {
  return (
    <dl className="flex flex-wrap items-stretch gap-4">
      {stats.map((stat) => (
        <div key={stat.label} className={`${card} flex min-w-0 flex-1 basis-[200px] flex-col gap-1.5 p-5 whitespace-nowrap`}>
          <dt className="text-[13px] font-medium text-[#4a4a4a]">{stat.label}</dt>
          <dd className="flex flex-col gap-1.5">
            <span className="text-[26px] font-semibold text-[#111]">{stat.value}</span>
            {stat.note && <span className={`text-[12px] font-medium ${stat.muted ? 'text-[#6b6b6b]' : stat.note.startsWith('↓') ? 'text-[#b42318]' : 'text-[#027a48]'}`}>{stat.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export default ReportStats
