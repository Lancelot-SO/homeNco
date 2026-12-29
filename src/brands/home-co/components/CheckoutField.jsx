import { useId } from 'react'
import chevronDown from '../assets/icons/chevron-down-12.svg'
import check11 from '../assets/icons/checkout-check-white-11.svg'
import check14 from '../assets/icons/checkout-check-white-14.svg'
import Icon from '../../../shared/components/Icon'

const variants = {
  // Contact and address fields.
  default: {
    gap: 'gap-1.5',
    box: 'rounded-[14px] px-4 pt-2.5 pb-3',
    idle: 'border-line',
    label: 'text-[12px] leading-[1.4] text-[#7a7772]',
    control: 'text-[14px] leading-[1.5] text-[#1f1d1a]',
  },
  // Card form fields.
  card: {
    gap: 'gap-1',
    box: 'rounded-[10px] px-[14px] py-2.5',
    idle: 'border-[#d9d9d9]',
    label: 'text-[12px] text-[#6b6b6b]',
    control: 'text-[15px] font-medium text-[#111] placeholder:font-normal',
  },
  // The mobile-money number sits in its payment option without a visible box.
  plain: {
    gap: 'gap-0.5',
    box: 'rounded-[10px] px-3 py-[9px] lg:rounded-[14px] lg:px-4 lg:py-3',
    idle: 'border-transparent',
    label: 'text-[12px] leading-[1.4] text-[#5b5853]',
    control: 'text-[15px] leading-[1.35] font-semibold text-[#1f1d1a] placeholder:font-normal',
  },
}

// A labelled input (or select, when given `options`) with the label inside the box and the error underneath.
export function CheckoutField({ label, hint, error, aside, variant = 'default', options, className = '', ...props }) {
  const id = useId()
  const style = variants[variant]
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined
  const controlClass = `w-full min-w-0 bg-transparent outline-none placeholder:text-[#b3b3b3] ${style.control}`
  const shared = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, ...props }

  return (
    <div className={`min-w-0 ${className}`}>
      <div
        className={`flex items-center gap-2.5 border bg-white transition-shadow focus-within:border-[#1f1d1a] focus-within:shadow-[0_0_0_0.5px_#1f1d1a] ${style.box} ${error ? 'border-sale' : style.idle}`}
      >
        <div className={`flex min-w-0 flex-1 flex-col ${style.gap}`}>
          <label htmlFor={id} className={style.label}>
            {label}
          </label>
          {options ? (
            <div className="relative">
              <select {...shared} className={`${controlClass} h-[21px] cursor-pointer appearance-none py-0 pr-6 ${props.value ? '' : 'text-[#b3b3b3]'}`}>
                {options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled} className="text-[#1f1d1a]">
                    {option.label}
                  </option>
                ))}
              </select>
              <Icon src={chevronDown} className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2" />
            </div>
          ) : (
            <input {...shared} className={controlClass} />
          )}
          {hint && (
            <p id={`${id}-hint`} className="text-[12px] leading-[1.4] text-[#1f1d1a]">
              {hint}
            </p>
          )}
        </div>
        {aside}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 px-1 text-[12px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

// Square checkbox drawn to the design; `small` is the 16px one in the card form.
export function CheckoutCheckbox({ checked, onChange, small = false, className = '', children }) {
  return (
    <label className={`flex cursor-pointer items-center ${small ? 'gap-2' : 'gap-2.5'} ${className}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        className={`flex shrink-0 items-center justify-center rounded-[4px] border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${small ? 'size-4' : 'size-[18px]'} ${checked ? (small ? 'border-[#111] bg-[#111]' : 'border-[#1f1d1a] bg-[#1f1d1a]') : 'border-[#d2d0cc] bg-white'}`}
      >
        {checked && <Icon src={small ? check14 : check11} />}
      </span>
      <span className={small ? 'text-[13px] text-[#4a4a4a]' : 'text-[13px] leading-[1.45] text-[#1f1d1a]'}>{children}</span>
    </label>
  )
}
