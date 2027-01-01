import { useState } from 'react'
import arrowUpRight from '../assets/icons/arrow-up-right-14.svg'
import calendarIcon from '../assets/icons/calendar-16.svg'
import bellIcon from '../assets/icons/notifications-40.svg'
import searchIcon from '../assets/icons/search-16.svg'
import { today } from '../data/dashboard'
import { useNotifications } from '../data/notifications'
import { useAdmin } from '../session/admin'
import MobileTopBar from './MobileTopBar'
import NotificationsDrawer from './NotificationsDrawer'
import SearchPanel from './SearchPanel'
import { buttonVariants, focusRing } from './styles'

// Search, the date, a link to the storefront and notifications. Phones get MobileTopBar instead.
function TopBar() {
  const { store, user } = useAdmin()
  const notifications = useNotifications(store.id, user?.id)
  const [open, setOpen] = useState(null)
  const close = () => setOpen(null)
  const unread = notifications.filter((item) => item.unread).length

  return (
    <>
      <MobileTopBar unread={unread} onSearch={() => setOpen('search')} onNotifications={() => setOpen('notifications')} />
      <header className="relative hidden h-[72px] shrink-0 items-center gap-3 border-b border-[#e7e5e1] bg-white px-8 py-[14px] lg:flex">
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setOpen('search')}
          className={`flex h-11 w-[420px] min-w-0 shrink items-center gap-2.5 rounded-[10px] bg-[#f6f5f3] px-[14px] text-left text-[14px] text-[#7a7772] transition-colors hover:bg-[#efeeeb] ${focusRing}`}
        >
          <img src={searchIcon} alt="" className="shrink-0" />
          <span className="truncate">Search orders, products, customers…</span>
        </button>
        <div className="min-w-0 flex-1" />
        <p className="flex shrink-0 items-center gap-2 rounded-[10px] border border-[#e7e5e1] px-3 py-2.5 text-[13px] font-medium whitespace-nowrap text-[#1f1d1a]">
          <img src={calendarIcon} alt="" className="shrink-0" />
          {today.short}
        </p>
        <a href={store.storefront} target="_blank" rel="noreferrer" className={`${buttonVariants.outline} px-[14px] py-2.5 text-[13px]`}>
          View store
          <img src={arrowUpRight} alt="" className="shrink-0" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          onClick={() => setOpen('notifications')}
          className={`relative shrink-0 rounded-[10px] ${focusRing}`}
        >
          <img src={bellIcon} alt="" />
          {/* The exported bell carries the unread dot; it is covered once everything is read. */}
          {!unread && <span className="absolute top-[7px] left-[23px] size-2.5 rounded-full bg-white" />}
        </button>
      </header>
      {open === 'search' && <SearchPanel onClose={close} />}
      {open === 'notifications' && <NotificationsDrawer notifications={notifications} onClose={close} />}
    </>
  )
}

export default TopBar
