import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import chevronDown from '../assets/icons/chevron-down-16.svg'
import logo from '../assets/icons/logo.svg'
import { navFooter, navGroups } from '../data/nav'
import { canSee, useAdmin } from '../session/admin'
import StoreMenu from './StoreMenu'
import { focusRing } from './styles'
import { useNavCounts } from './useNavCounts'

const badgeTones = { brand: 'bg-brand text-white', danger: 'bg-[#fff1f1] text-[#a80000]' }

function NavItem({ item, count }) {
  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] transition-colors ${focusRing} ${isActive ? 'bg-[#f5f5f5] font-semibold text-[#1f1d1a]' : 'font-medium text-[#5b5853] hover:bg-[#f6f5f3]'}`
      }
    >
      <img src={item.icon} alt="" className="shrink-0" />
      <span className="min-w-0 flex-1">{item.label}</span>
      {item.badge && count > 0 && (
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badgeTones[item.badge]}`}>
          {count}
          <span className="sr-only">{item.badge === 'danger' ? ' need attention' : ' waiting'}</span>
        </span>
      )}
    </NavLink>
  )
}

function Sidebar() {
  const { store, user } = useAdmin()
  const counts = useNavCounts()
  // Box of the switcher button while its menu is open, otherwise null.
  const [storeMenuAnchor, setStoreMenuAnchor] = useState(null)

  return (
    <aside className="sticky top-0 hidden h-screen w-[256px] shrink-0 flex-col justify-between gap-5 overflow-y-auto [scrollbar-width:thin] border-r border-[#e7e5e1] bg-white px-4 pt-6 pb-5 lg:flex">
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-2 pl-2">
          <Link to="/admin" aria-label="HOME & CO. admin home" className={`rounded-[4px] ${focusRing}`}>
            <img src={logo} alt="" className="h-[36.25px] w-[100px]" />
          </Link>
          <span className="rounded-[6px] bg-[#1f1d1a] px-2 py-[3px] text-[10px] font-bold text-white">ADMIN</span>
        </div>
        <div>
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={Boolean(storeMenuAnchor)}
            onClick={(event) => setStoreMenuAnchor(event.currentTarget.getBoundingClientRect())}
            className={`flex w-full items-center gap-2.5 rounded-[14px] bg-[#f6f5f3] p-3 text-left transition-colors hover:bg-[#efeeeb] ${focusRing}`}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand text-[16px] font-bold text-white">{store.mark}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[14px] font-semibold text-[#1f1d1a]">{store.name}</span>
              <span className="truncate text-[12px] text-[#7a7772]">Tap to switch store</span>
            </span>
            <img src={chevronDown} alt="" className="shrink-0" />
          </button>
          {storeMenuAnchor && <StoreMenu anchor={storeMenuAnchor} onClose={() => setStoreMenuAnchor(null)} />}
        </div>
        <nav aria-label="Admin" className="flex flex-col gap-5">
          {navGroups
            .map((group) => ({ ...group, items: group.items.filter((item) => canSee(user, item.min)) }))
            .filter((group) => group.items.length)
            .map((group) => (
              <div key={group.label} className="flex flex-col gap-0.5">
                <p className="pb-1.5 pl-3 text-[11px] font-semibold text-[#7a7772]">{group.label}</p>
                {group.items.map((item) => (
                  <NavItem key={item.to} item={item} count={counts[item.to]} />
                ))}
              </div>
            ))}
        </nav>
      </div>
      <div className="flex flex-col gap-0.5">
        {navFooter
          .filter((item) => canSee(user, item.min))
          .map((item) => (
            <NavItem key={item.to} item={item} />
          ))}
        <Link to="/admin/profile" className={`flex items-center gap-2.5 rounded-[10px] px-3 pt-3 pb-1 ${focusRing}`}>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5] text-[13px] font-bold text-[#111]">{user.initials}</span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate text-[14px] font-semibold text-[#1f1d1a]">{user.name}</span>
            <span className="truncate text-[12px] text-[#7a7772]">{user.access}</span>
          </span>
        </Link>
      </div>
    </aside>
  )
}

export default Sidebar
