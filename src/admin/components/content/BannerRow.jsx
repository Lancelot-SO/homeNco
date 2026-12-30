import { Link } from 'react-router'
import calendarIcon from '../../assets/content/calendar-14.svg'
import clockIcon from '../../assets/content/clock-14.svg'
import { bannerNote, bannerStatus } from '../../data/content'
import StatusPill from '../StatusPill'
import { focusRing } from '../styles'

// Class for the bordered row a banner sits in; the grip (when the row can be reordered) comes before <BannerRow>.
export const bannerRowClass = 'flex items-center gap-[14px] rounded-[14px] border border-[#e7e5e1] bg-white py-3 pr-4 pl-3'

// One banner in a list: picture, name, where it links, when it shows and a link to its editor.
function BannerRow({ banner }) {
  const status = bannerStatus(banner)
  return (
    <>
      <span className="flex size-[60px] shrink-0 items-center justify-center rounded-[12px] bg-[#f5f5f5] p-1.5">
        {banner.image ? <img src={banner.image} alt="" draggable={false} className="size-12 rounded-[10px] object-cover" /> : <span className="size-12 rounded-[10px] bg-[#ececea]" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[14px] font-semibold text-[#1f1d1a]">{banner.name}</span>
        <span className="truncate text-[12px] text-[#7a7772]">{bannerNote(banner)}</span>
      </div>
      <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-medium whitespace-nowrap text-[#5b5853] max-sm:hidden">
        <img src={status.scheduled ? calendarIcon : clockIcon} alt="" />
        {status.dates}
      </span>
      <StatusPill tone={status.tone}>{status.label}</StatusPill>
      <Link to={`/admin/content/banners/${banner.id}`} aria-label={`Edit banner: ${banner.name}`} className={`shrink-0 rounded-[4px] text-[13px] font-semibold text-[#5b5853] hover:text-[#1f1d1a] hover:underline ${focusRing}`}>
        Edit
      </Link>
    </>
  )
}

export default BannerRow
