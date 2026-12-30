// On/off switch. Give it `children` for a visible label (a title, optionally with a `description`), or `aria-label`.
function Toggle({ checked, onChange, description, className = '', children, ...props }) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-3 ${className}`}>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" {...props} />
      <span className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${checked ? 'bg-brand' : 'bg-[#d2d0cc]'}`}>
        <span className={`absolute top-[3px] left-[3px] size-4 rounded-full bg-white transition-transform ${checked ? 'translate-x-[18px]' : ''}`} />
      </span>
      {children && (
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[14px] font-medium text-[#1f1d1a]">{children}</span>
          {description && <span className="text-[12px] text-[#7a7772]">{description}</span>}
        </span>
      )}
    </label>
  )
}

export default Toggle
