import check from '../assets/icons/checkout-m-section-check-14.svg'
import Icon from '../../../shared/components/Icon'

// One card of the checkout form. On mobile a `collapsed` section shows its one-line `summary` with an Edit
// button instead of its fields; on desktop the fields are always shown.
function CheckoutSection({ id, title, aside, collapsed = false, summary, onEdit, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`flex w-full scroll-mt-4 flex-col rounded-[12px] border border-line bg-white p-3.5 lg:gap-4 lg:px-6 lg:pt-[22px] lg:pb-6 ${collapsed ? 'gap-1 px-4' : 'gap-2.5'}`}
    >
      <div className="flex items-center gap-2 lg:gap-3">
        <h2 id={`${id}-title`} className="flex-1 text-[15px] leading-[1.35] font-semibold text-[#1f1d1a] lg:text-[22px] lg:leading-none lg:tracking-[-0.01em]">
          {title}
        </h2>
        {collapsed && (
          <>
            <Icon src={check} className="lg:hidden" />
            <button type="button" onClick={onEdit} className="text-[12px] leading-[1.4] text-[#1f1d1a] hover:underline lg:hidden">
              Edit<span className="sr-only"> {title.toLowerCase()}</span>
            </button>
          </>
        )}
        {aside && <div className={`text-[12px] leading-[1.4] text-[#5b5853] ${collapsed ? 'hidden lg:block' : ''}`}>{aside}</div>}
      </div>
      {collapsed && <p className="text-[12px] leading-[1.4] break-words text-[#5b5853] lg:hidden">{summary}</p>}
      <div className={`flex-col gap-2.5 lg:gap-4 ${collapsed ? 'hidden lg:flex' : 'flex'}`}>{children}</div>
    </section>
  )
}

export default CheckoutSection
