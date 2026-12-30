import { useId } from 'react'

// Labelled multi-line text box, styled like Field.
function TextAreaField({ label, error, rows = 3, className = '', ...props }) {
  const id = useId()
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] font-medium text-[#4a4a4a]">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className={`w-full resize-y rounded-[10px] border bg-white px-[14px] py-[11px] text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b] focus:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}
        {...props}
      />
      {error && <p className="text-[12px] font-medium text-[#b42318]">{error}</p>}
    </div>
  )
}

export default TextAreaField
