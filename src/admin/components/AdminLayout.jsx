import { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import MobileTabBar from './MobileTabBar'
import { PageHeadingContext } from './pageHeading'
import Sidebar from './Sidebar'
import TopBar from './TopBar'

// Frame of every signed-in admin screen: sidebar, top bar, then the page.
// Below `lg` it becomes the phone layout: a title bar on top and tabs along the bottom.
function AdminLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const [heading, setHeading] = useState(null)
  const headingContext = useMemo(() => ({ heading, setHeading }), [heading])

  return (
    <PageHeadingContext.Provider value={headingContext}>
      <div className="flex min-h-screen items-start bg-[#f6f5f3] leading-[normal]">
        <title>Admin · HOME &amp; CO.</title>
        <Sidebar />
        <div className="flex min-h-screen min-w-0 flex-1 flex-col">
          <TopBar />
          <main className="flex flex-col gap-3 p-4 pb-[110px] lg:gap-6 lg:px-8 lg:pt-7 lg:pb-10">
            <Outlet />
          </main>
        </div>
        <MobileTabBar />
      </div>
    </PageHeadingContext.Provider>
  )
}

export default AdminLayout
