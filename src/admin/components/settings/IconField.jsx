import { useId } from 'react'

// Field with a 16px icon or a fixed `prefix` inside the box, before the text, and an optional muted `suffix` after it.
// `mutedPrefix` draws the prefix as a unit ("1 USD =") instead of as the start of the value.
function IconField({ label, icon, prefix, mutedPrefix, suffix, error, className = '', ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-[#4a4a4a]">
        {label}
      </label>
      <div className={`flex items-center gap-2 rounded-[10px] border bg-white px-[14px] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}>
        {icon && <img src={icon} alt="" className="shrink-0" />}
        {prefix && <span className={`shrink-0 ${mutedPrefix ? 'text-[13px] text-[#6b6b6b]' : 'text-[14px] font-medium text-[#111]'}`}>{prefix}</span>}
        <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} className={`w-full min-w-0 flex-1 bg-transparent py-[11px] text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b] ${prefix && !mutedPrefix ? '-ml-2' : ''}`} {...props} />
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

export default IconField
