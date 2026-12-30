import { useContext } from 'react'
import { Link, useLocation } from 'react-router'
import backIcon from '../assets/mobile/arrow-left-22.svg'
import bellIcon from '../assets/mobile/bell-18.svg'
import searchIcon from '../assets/mobile/search-18.svg'
import { today } from '../data/dashboard'
import { mobileTabs, moreGroups } from '../data/mobileNav'
import { useAdmin } from '../session/admin'
import { PageHeadingContext } from './pageHeading'
import { focusRing } from './styles'

const sections = [...mobileTabs, ...moreGroups.flatMap((group) => group.items)]
const iconButton = `relative flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5] ${focusRing}`

// Top bar of the phone layout: the page's title, with a back arrow on screens inside a section.
function MobileTopBar({ unread, onSearch, onNotifications }) {
  const { store } = useAdmin()
  const { heading } = useContext(PageHeadingContext)
  const { pathname } = useLocation()

  // "/admin/orders/HC-10495" → section "/admin/orders", and the screen is nested inside it.
  const [, , first, ...rest] = pathname.replace(/\/+$/, '').split('/')
  const sectionPath = first ? `/admin/${first}` : '/admin'
  const section = sections.find((entry) => entry.to === sectionPath)
  const nested = rest.length > 0
  const title = heading?.title ?? section?.label ?? 'Admin'
  const subtitle = heading?.subtitle ?? (nested ? undefined : `${store.name} · ${today.brief}`)

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-line bg-white px-4 py-[14px] lg:hidden">
      {nested && (
        <Link to={sectionPath} aria-label={`Back to ${section?.label ?? 'the previous screen'}`} className={`shrink-0 rounded-[4px] ${focusRing}`}>
          <img src={backIcon} alt="" />
        </Link>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-px">
        <h1 className={`truncate font-semibold text-[#111] ${nested ? 'text-[17px]' : 'text-[20px]'}`}>{title}</h1>
        {subtitle && <p className="truncate text-[12px] text-[#6b6b6b]">{subtitle}</p>}
      </div>
      <button type="button" aria-haspopup="dialog" aria-label="Search" onClick={onSearch} className={iconButton}>
        <img src={searchIcon} alt="" />
      </button>
      <button type="button" aria-haspopup="dialog" aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} onClick={onNotifications} className={iconButton}>
        <img src={bellIcon} alt="" />
        {unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-[#b42318]" />}
      </button>
    </header>
  )
}

export default MobileTopBar
