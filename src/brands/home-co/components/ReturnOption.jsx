// A radio drawn as a bordered card: title with an optional note underneath.
function ReturnOption({ name, value, checked, onChange, label, note, mobileNote = note, invalid = false }) {
  return (
    <label
      className={`flex w-full cursor-pointer items-center gap-3 bg-white p-[14px] transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand lg:gap-[14px] lg:p-4 ${note ? 'rounded-[14px]' : 'rounded-[10px]'} ${
        checked ? 'border-[1.5px] border-[#111]' : `border hover:border-[#ccc] ${invalid ? 'border-sale' : 'border-line'}`
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      <span aria-hidden className={`size-5 shrink-0 rounded-full bg-white ${checked ? 'border-[6px] border-[#111]' : 'border-[1.5px] border-[#ccc]'}`} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
        <span className="text-[14px] font-semibold text-[#111] lg:text-[15px]">{label}</span>
        {note && (
          <span className="text-[12px] text-[#6b6b6b] lg:text-[13px]">
            <span className="lg:hidden">{mobileNote}</span>
            <span className="hidden lg:inline">{note}</span>
          </span>
        )}
      </span>
    </label>
  )
}

export default ReturnOption
