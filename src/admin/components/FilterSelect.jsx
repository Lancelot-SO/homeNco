import chevronDown from '../assets/icons/chevron-down-14.svg'

// Compact filter above a table, shown as "Label: Choice". A real <select> sits over the drawn button,
// so it works with the keyboard and the platform's own picker. `options` is [{ value, label }].
function FilterSelect({ label, value, options, onChange, icon }) {
  const selected = options.find((option) => option.value === value) ?? options[0]
  return (
    <label className="relative flex shrink-0 items-center gap-2 rounded-[10px] border border-[#e7e5e1] bg-white py-2.5 pr-3 pl-[14px] text-[13px] font-medium whitespace-nowrap text-[#1f1d1a] focus-within:border-brand hover:bg-[#fbfaf9]">
      {icon && <img src={icon} alt="" className="shrink-0" />}
      <span>
        {label ? `${label}: ` : ''}
        {selected?.label}
      </span>
      <img src={chevronDown} alt="" className="shrink-0" />
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default FilterSelect
