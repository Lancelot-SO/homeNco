import chevronDown from '../../assets/icons/chevron-down-ink-14.svg'

// Dropdown whose label is the card heading above it, so it is named with `aria-label` instead of a visible label.
// `options` is [{ value, label }] or plain strings.
function PlainSelect({ value, onChange, options, className = '', ...props }) {
  return (
    <div className={`relative ${className}`}>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="w-full appearance-none rounded-[12px] border border-line bg-white py-[11px] pr-10 pl-[14px] text-[14px] font-medium text-[#111] outline-none focus:border-brand" {...props}>
        {options.map((option) => {
          const entry = typeof option === 'string' ? { value: option, label: option } : option
          return (
            <option key={entry.value} value={entry.value}>
              {entry.label}
            </option>
          )
        })}
      </select>
      <img src={chevronDown} alt="" className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2" />
    </div>
  )
}

export default PlainSelect
