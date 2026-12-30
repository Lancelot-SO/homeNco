import { useId } from 'react'

// Labelled text input with an icon inside it, styled like the shared Field (which has no room for an icon).
function IconField({ label, icon, error, className = '', ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-[#4a4a4a]">
        {label}
      </label>
      <div className={`flex items-center gap-2 rounded-[10px] border bg-white px-[14px] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}>
        <img src={icon} alt="" className="shrink-0" />
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent py-[11px] text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b]"
          {...props}
        />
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
