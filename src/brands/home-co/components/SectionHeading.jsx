// Centred section title with rules either side. `action` (desktop only) sits at the right edge.
function SectionHeading({ title, children, action, rulesOnMobile = true }) {
  const rule = `h-[1.5px] w-8 shrink-0 bg-brand lg:w-[90px] ${rulesOnMobile ? '' : 'hidden lg:block'}`
  return (
    <div className="flex w-full items-center">
      <div className="hidden h-[100px] flex-1 lg:block" />
      <div className="flex flex-1 flex-col items-center gap-1.5 lg:flex-none lg:gap-2">
        <div className="flex items-center gap-3 lg:gap-[22px]">
          <span className={rule} />
          <h2 className="text-center text-[22px] leading-[normal] font-bold tracking-[-0.005em] text-ink lg:text-[34px] lg:tracking-[-0.008em] lg:whitespace-nowrap">{title}</h2>
          <span className={rule} />
        </div>
        {children}
      </div>
      <div className="hidden flex-1 items-center justify-end lg:flex">{action}</div>
    </div>
  )
}

export default SectionHeading
