import { useId } from 'react'
import chevronDown from '../assets/icons/address-chevron-down-15.svg'
import Icon from '../../../shared/components/Icon'

const box = 'rounded-[10px] border bg-white transition-shadow focus-within:border-[#111] focus-within:shadow-[0_0_0_0.5px_#111]'
const control = 'w-full min-w-0 bg-transparent p-[14px] text-[15px] leading-[normal] text-[#111] outline-none placeholder:text-[#6b6b6b] lg:px-4 lg:leading-[1.5]'

// A labelled input (or select, when given `options`) with the label above the box and the error underneath.
// `aside` sits beside the box (the "Use my location" button); `children` go under it (hints).
function AddressField({ label, error, options, suggestions, aside, className = '', children, ...props }) {
  const id = useId()
  const shared = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined, ...props }

  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[12px] leading-[normal] font-medium text-[#6b6b6b] lg:leading-[1.5]">
        {label}
      </label>
      <div className="flex flex-col items-start gap-2 lg:flex-row lg:gap-2.5">
        <div className={`relative w-full min-w-0 lg:flex-1 ${box} ${error ? 'border-sale' : 'border-line'}`}>
          {options ? (
            <>
              <select {...shared} className={`${control} cursor-pointer appearance-none pr-10 ${props.value ? '' : 'text-[#6b6b6b]'}`}>
                {options.map((option) => (
                  <option key={option.value} value={option.value} disabled={option.disabled} className="text-[#111]">
                    {option.label}
                  </option>
                ))}
              </select>
              <Icon src={chevronDown} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
            </>
          ) : (
            <input {...shared} list={suggestions ? `${id}-list` : undefined} className={control} />
          )}
          {suggestions && (
            <datalist id={`${id}-list`}>
              {suggestions.map((value) => (
                <option key={value} value={value} />
              ))}
            </datalist>
          )}
        </div>
        {aside}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-[12px] leading-[1.5] text-sale">
          {error}
        </p>
      )}
      {children}
    </div>
  )
}

export default AddressField
