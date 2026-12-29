import { useId, useState } from 'react'
import check11 from '../assets/icons/checkout-check-white-11.svg'
import check14 from '../assets/icons/auth-check-white-14.svg'
import Icon from '../../../shared/components/Icon'

// Desktop look per frame: `strong` on the tabbed screens, `soft` on the single-task ones. Mobile is the same for both.
const tones = {
  strong: {
    wrap: 'lg:gap-2',
    label: 'lg:text-[13px] lg:text-[#1f1d1a]',
    box: 'lg:border-[#d2d0cc] lg:px-4',
    input: 'lg:placeholder:text-[#7a7772]',
  },
  soft: {
    wrap: '',
    label: 'lg:leading-[1.5]',
    box: 'lg:px-4',
    input: 'lg:leading-[1.5]',
  },
}

// Labelled input with the label above the box and the error underneath. `labelAside` sits at the label's right
// (desktop "Forgot password?"), `aside` inside the box at the right (show / hide).
export function AuthField({ label, labelAside, aside, error, hint, tone = 'strong', className = '', ...props }) {
  const id = useId()
  const style = tones[tone]
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div className={`flex w-full flex-col gap-1.5 ${style.wrap} ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <label htmlFor={id} className={`text-[12px] leading-[normal] font-medium text-[#6b6b6b] ${style.label}`}>
          {label}
        </label>
        {labelAside}
      </div>
      <div
        className={`flex items-center gap-2.5 rounded-[10px] border bg-white px-[14px] transition-shadow focus-within:border-[#111] focus-within:shadow-[0_0_0_0.5px_#111] ${error ? 'border-sale' : `border-line ${style.box}`}`}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
          className={`w-full min-w-0 bg-transparent py-[14px] text-[15px] leading-[normal] text-[#111] outline-none placeholder:text-[#6b6b6b] ${style.input}`}
        />
        {aside}
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[12px] leading-[1.4] text-[#6b6b6b]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// Password input with a show / hide switch. The value only ever lives in the parent's state.
export function AuthPasswordField({ autoComplete = 'current-password', ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <AuthField
      {...props}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      autoCapitalize="none"
      spellCheck={false}
      aside={
        <button
          type="button"
          aria-pressed={visible}
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((value) => !value)}
          className="shrink-0 rounded-[4px] text-[13px] leading-[1.5] font-semibold text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
    />
  )
}

export function AuthCheckbox({ checked, onChange, className = '', children }) {
  return (
    <label className={`flex cursor-pointer items-center gap-2.5 ${className}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        className={`flex size-5 shrink-0 items-center justify-center rounded-[6px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand lg:size-[18px] lg:rounded-[4px] ${checked ? 'border-[#111] bg-[#111] lg:border-[#1f1d1a] lg:bg-[#1f1d1a]' : 'border-[#d2d0cc] bg-white'}`}
      >
        {checked && <Icon src={check11} mobileSrc={check14} />}
      </span>
      <span className="text-[14px] leading-[1.5] text-[#111] lg:leading-[normal] lg:text-[#5b5853]">{children}</span>
    </label>
  )
}
