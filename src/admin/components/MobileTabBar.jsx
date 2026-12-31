import { NavLink, useLocation } from 'react-router'
import { mobileTabs, morePaths } from '../data/mobileNav'
import { focusRing } from './styles'
import { useNavCounts } from './useNavCounts'

// Bottom tabs of the phone layout.
function MobileTabBar() {
  const { pathname } = useLocation()
  const counts = useNavCounts()
  const underMore = morePaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))

  return (
    <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-30 flex h-[74px] items-start justify-between border-t border-line bg-white px-3 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden">
      {mobileTabs.map((tab) => (
        <NavLink key={tab.to} to={tab.to} end={tab.end} className={`relative flex w-[66px] flex-col items-center gap-1 rounded-[8px] ${focusRing}`}>
          {({ isActive }) => {
            const active = tab.to === '/admin/more' ? underMore : isActive
            return (
              <>
                <img src={active ? tab.activeIcon : tab.icon} alt="" />
                <span className={`text-[11px] ${active ? 'font-semibold text-[#111]' : 'font-medium text-[#6b6b6b]'}`}>{tab.label}</span>
                {tab.badge && counts[tab.to] > 0 && (
                  <span className="absolute -top-1 left-[38px] flex size-[18px] items-center justify-center rounded-full bg-[#b42318] text-[10px] font-bold text-white">
                    {counts[tab.to]}
                    <span className="sr-only"> waiting</span>
                  </span>
                )}
              </>
            )
          }}
        </NavLink>
      ))}
    </nav>
  )
}

export default MobileTabBar
