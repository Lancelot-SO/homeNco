import { useId } from 'react'

// Labelled input with fixed text before or after the value ("GHS 300.00", "15 %"), or an icon before it.
function AffixField({ label, prefix, suffix, icon, error, className = '', ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-[#4a4a4a]">
        {label}
      </label>
      <div className={`flex items-center gap-2 rounded-[12px] border bg-white px-[14px] focus-within:border-brand has-disabled:bg-[#f6f5f3] ${error ? 'border-[#b42318]' : 'border-line'}`}>
        {icon && <img src={icon} alt="" className="shrink-0" />}
        {prefix && <span className="shrink-0 text-[13px] text-[#6b6b6b]">{prefix}</span>}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="w-full min-w-0 flex-1 bg-transparent py-[11px] text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b] disabled:cursor-not-allowed"
          {...props}
        />
        {suffix && <span className="shrink-0 text-[13px] text-[#6b6b6b]">{suffix}</span>}
      </div>
      {error && (
        <p id={errorId} className="text-[12px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  )
}

export default AffixField
