import checkIcon from '../assets/icons/check-white-12.svg'

const sizes = {
  // Row selection in tables.
  md: 'size-[18px] rounded-[5px] border-[1.5px]',
  // Options inside forms and dialogs.
  sm: 'size-4 rounded-[4px] border',
}

// Checkbox drawn to the design over a real input. Give it `children` for a visible label, or `aria-label`.
function Checkbox({ checked, onChange, size = 'md', className = '', children, ...props }) {
  return (
    <label className={`relative z-10 inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#4a4a4a] ${className}`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" {...props} />
      <span className={`flex shrink-0 items-center justify-center peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${sizes[size]} ${checked ? 'border-brand bg-brand' : 'border-[#d2d0cc] bg-white'}`}>
        {checked && <img src={checkIcon} alt="" />}
      </span>
      {children}
    </label>
  )
}

export default Checkbox
