import { usePageHeading } from '../pageHeading'

// Header of an order, return or packing slip page: the title with its status pills beside it, a summary line
// and the page's buttons on the right. On phones the title (as `mobileTitle` if given, over `mobileSubtitle`)
// moves into the top bar, leaving the pills and buttons here.
function DetailHeader({ title, mobileTitle = title, mobileSubtitle, pills, children, actions }) {
  usePageHeading(mobileTitle, mobileSubtitle)
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-1.5">
        <div className={`flex-wrap items-center gap-2.5 ${pills ? 'flex' : 'hidden lg:flex'}`}>
          <h1 className="hidden text-[28px] font-semibold text-[#1f1d1a] lg:block">{title}</h1>
          {pills}
        </div>
        <p className="text-[14px] text-[#5b5853]">{children}</p>
      </div>
      {actions}
    </div>
  )
}

export default DetailHeader
