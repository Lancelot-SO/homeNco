import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import PageHeader from '../../components/PageHeader'
import { card, focusRing } from '../../components/styles'
import { settingsNav } from '../../data/settings'
import { clearSettingsError, useSettingsLoader } from '../../data/settingsStore'
import { useAdmin } from '../../session/admin'

// Shared frame of every settings area: the page header, the side list and the area itself.
// The header's button belongs to the area, so areas render it into `actionSlot` (see SettingsPage).
function SettingsLayout() {
  const [actionSlot, setActionSlot] = useState(null)
  const { pathname } = useLocation()
  const { storeId } = useAdmin()
  const { loading, error } = useSettingsLoader()

  useEffect(() => {
    if (!error) return undefined
    const timer = window.setTimeout(clearSettingsError, 8000)
    return () => window.clearTimeout(timer)
  }, [error])

  // The add-store dialog has its own address but is still the store area.
  const inStores = pathname.startsWith('/admin/settings/stores')
  return (
    <>
      <PageHeader title="Settings" actions={<div ref={setActionSlot} className="flex items-center gap-2.5" />}>
        Store details, payments, staff and notifications.
      </PageHeader>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <nav aria-label="Settings" className={`${card} flex w-full flex-col gap-0.5 p-2 lg:w-[220px] lg:shrink-0`}>
          {settingsNav.map((item) => (
            <NavLink
              key={item.label}
              to={item.to ? `/admin/settings/${item.to}` : '/admin/settings'}
              end
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-[14px] transition-colors ${focusRing} ${isActive || (!item.to && inStores) ? 'bg-[#f5f5f5] font-semibold text-[#111]' : 'font-medium text-[#4a4a4a] hover:bg-[#f5f5f5]'}`
              }
            >
              <img src={item.icon} alt="" className="shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        {/* Keyed by store, so switching store starts each area from that store's settings. */}
        <div key={storeId} className="flex w-full min-w-0 flex-1 flex-col gap-5">
          {!loading && <Outlet context={{ actionSlot }} />}
        </div>
      </div>
      {error && (
        <p role="alert" className="fixed bottom-5 left-1/2 z-[100] w-[min(92vw,460px)] -translate-x-1/2 rounded-[12px] bg-[#b42318] px-4 py-3 text-center text-[13px] font-medium text-white shadow-lg">
          {error}
        </p>
      )}
    </>
  )
}

export default SettingsLayout
