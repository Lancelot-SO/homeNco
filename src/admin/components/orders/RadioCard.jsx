import radioOff from '../../assets/orders/radio-off-16.svg'
import radioOn from '../../assets/orders/radio-on-16.svg'

// One choice in a list of bordered options (payment method, how to resolve a return). Give every card of a
// group the same `name`. `padding` differs between the designs that use it.
function RadioCard({ name, checked, onChange, title, detail, disabled = false, padding = 'px-3.5 py-3' }) {
  return (
    <label className={`flex items-center gap-2.5 rounded-[12px] border has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${padding} ${checked ? 'border-brand' : 'border-line'} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} disabled={disabled} className="sr-only" />
      <img src={checked ? radioOn : radioOff} alt="" className="shrink-0" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-semibold text-[#111]">{title}</span>
        <span className="text-[12px] text-[#6b6b6b]">{detail}</span>
      </span>
    </label>
  )
}

export default RadioCard
