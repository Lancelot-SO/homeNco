import AccountTabs from './AccountTabs'
import MobilePageBar from './MobilePageBar'

// The frame every account page sits in: breadcrumb, heading and tabs on desktop, a back-arrow title bar on mobile.
// Contract: <AccountShell active="addresses" title="Your addresses" action={node}>page content</AccountShell>
//   active      an id from accountTabs in data/account.js (or undefined for pages outside the tabs)
//   title       the page heading; also the mobile title bar text
//   action      optional element shown beside the heading on desktop (e.g. an "Add address" button)
//   backTo      optional route for the mobile back button (defaults to /account)
//   crumb       optional breadcrumb label when it differs from the title (e.g. "Settings" under "Account settings")
//   mobileTitle optional mobile title bar text when it differs from the title
function AccountShell({ active, title, action, backTo = '/account', crumb, mobileTitle, children }) {
  return (
    <>
      <MobilePageBar title={mobileTitle ?? title} backTo={backTo} />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <header className="hidden items-end justify-between gap-6 lg:flex">
          <div className="flex min-w-0 flex-col gap-1.5">
            <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
              Account / <span aria-current="page">{crumb ?? title}</span>
            </nav>
            <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">{title}</h1>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
        <h1 className="sr-only lg:hidden">{title}</h1>
        <AccountTabs active={active} className="hidden lg:flex" />
        <div>{children}</div>
      </div>
    </>
  )
}

export default AccountShell
