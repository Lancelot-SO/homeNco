import { useId } from 'react'
import chevronDown from '../assets/icons/chevron-down-ink-14.svg'

// Labelled dropdown for forms and dialogs. `options` is [{ value, label }] or plain strings.
function SelectField({ label, value, onChange, options, error, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-[#4a4a4a]">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          className={`w-full appearance-none rounded-[12px] border bg-white py-[11px] pr-10 pl-[14px] text-[14px] font-medium text-[#111] outline-none focus:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}
          {...props}
        >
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
      {error && <p className="text-[12px] font-medium text-[#b42318]">{error}</p>}
    </div>
  )
}

export default SelectField
