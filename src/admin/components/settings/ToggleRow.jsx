import Toggle from '../Toggle'

// A setting with its switch on the right; rows are separated by a rule. `children` go between the text and the switch.
function ToggleRow({ title, description, checked, onChange, children }) {
  return (
    <div className="flex items-center gap-4 border-t border-line py-[14px]">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[14px] font-semibold text-[#111]">{title}</span>
        {description && <span className="text-[12px] text-[#6b6b6b]">{description}</span>}
      </div>
      {children}
      <Toggle checked={checked} onChange={onChange} aria-label={title} className="shrink-0" />
    </div>
  )
}

export default ToggleRow
