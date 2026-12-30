import { usePageHeading } from './pageHeading'

// Title, one-line summary and the page's actions (buttons) on the right.
// On phones the title moves into the top bar (as `mobileTitle` if given, with `mobileSubtitle` under it)
// and only the actions stay here.
function PageHeader({ title, mobileTitle = title, mobileSubtitle, children, actions }) {
  const inTopBar = usePageHeading(mobileTitle, mobileSubtitle)
  return (
    <div className={`flex-wrap items-end gap-3 ${inTopBar && !actions ? 'hidden lg:flex' : 'flex'}`}>
      <div className={`min-w-0 flex-1 basis-[280px] flex-col gap-1.5 ${inTopBar ? 'hidden lg:flex' : 'flex'}`}>
        <h1 className="text-[28px] font-semibold text-[#1f1d1a]">{title}</h1>
        {children && <p className="text-[14px] text-[#5b5853]">{children}</p>}
      </div>
      {actions}
    </div>
  )
}

export default PageHeader
