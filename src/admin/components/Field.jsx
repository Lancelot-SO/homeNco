import { useId } from 'react'

const sizes = {
  // Form fields inside the admin.
  md: { label: 'text-[#4a4a4a]', input: 'px-[14px] py-[11px] text-[14px] font-medium' },
  // The roomier fields of the sign-in screen.
  lg: { label: 'text-[#6b6b6b] leading-[1.5]', input: 'px-4 py-[14px] text-[15px] leading-[1.5]' },
}

// Labelled text input with an optional error line.
function Field({ label, error, size = 'md', className = '', inputClassName = '', 'aria-describedby': describedBy, ...props }) {
  const id = useId()
  const errorId = `${id}-error`
  const style = sizes[size]
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className={`text-[12px] font-medium ${style.label}`}>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={[describedBy, error && errorId].filter(Boolean).join(' ') || undefined}
        className={`w-full rounded-[10px] border bg-white text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b] focus:border-brand read-only:bg-[#f6f5f3] read-only:text-[#4a4a4a] ${error ? 'border-[#b42318]' : 'border-line'} ${style.input} ${inputClassName}`}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-[12px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  )
}

export default Field
