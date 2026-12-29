import { useId } from 'react'
import toggleOff from '../assets/icons/settings-toggle-off-44.svg'
import toggleOn from '../assets/icons/settings-toggle-on-44.svg'

// Label above a bordered input, with the error underneath (account settings, saved payments, delete account).
export function SettingsField({ label, error, hint, className = '', ...props }) {
  const id = useId()
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] leading-[1.5] font-medium text-[#6b6b6b]">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`w-full min-w-0 rounded-[10px] border bg-white px-4 py-[14px] text-[15px] leading-[1.5] text-[#111] outline-none transition-colors placeholder:text-[#6b6b6b] focus:border-[#111] ${error ? 'border-sale' : 'border-line'}`}
        {...props}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[12px] leading-[1.5] text-[#6b6b6b]">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-[1.5] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// The "HC3 / Toggle" switch. `labelledBy` points at the row's label.
export function SettingsToggle({ checked, onChange, labelledBy, describedBy }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className="shrink-0 cursor-pointer rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <img src={checked ? toggleOn : toggleOff} alt="" className="block" />
    </button>
  )
}

// Short confirmation shown at the bottom of the screen after a change is saved.
export function SettingsToast({ message }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
      {message && <p className="rounded-[10px] bg-[#111] px-4 py-2.5 text-[14px] leading-[1.5] font-semibold text-white shadow-[0_8px_24px_0_#0000002e]">{message}</p>}
    </div>
  )
}
