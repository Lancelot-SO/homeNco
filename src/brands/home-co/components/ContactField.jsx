import { useId } from 'react'

// A labelled input (or textarea with `multiline`). Mobile: label above a bordered control.
// Desktop: the label sits inside the box, like the checkout fields.
function ContactField({ label, error, multiline = false, className = '', ...props }) {
  const id = useId()
  const Control = multiline ? 'textarea' : 'input'
  const tone = error ? 'border-sale' : 'border-line'
  return (
    <div className={`flex min-w-0 flex-col ${className}`}>
      <div
        className={`flex flex-col gap-1.5 ${multiline ? 'flex-1' : ''} lg:rounded-[14px] lg:border lg:bg-white lg:px-4 lg:pt-2.5 lg:pb-3 lg:transition-shadow lg:focus-within:border-[#1f1d1a] lg:focus-within:shadow-[0_0_0_0.5px_#1f1d1a] ${error ? 'lg:border-sale' : 'lg:border-line'}`}
      >
        <label htmlFor={id} className="text-[12px] leading-[normal] font-medium text-[#6b6b6b] lg:leading-[1.4] lg:font-normal lg:text-[#7a7772]">
          {label}
        </label>
        <Control
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
          className={`w-full min-w-0 rounded-[10px] border bg-white p-[14px] text-[15px] leading-[normal] text-[#111] outline-none placeholder:text-[#6b6b6b] focus:border-[#1f1d1a] lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-[14px] lg:leading-[1.5] lg:text-[#1f1d1a] lg:placeholder:text-[#7a7772] ${tone} ${multiline ? 'min-h-[114px] resize-none lg:min-h-[120px] lg:flex-1' : ''}`}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 px-1 text-[12px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

export default ContactField
