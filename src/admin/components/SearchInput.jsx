import searchIcon from '../assets/icons/search-16.svg'

// Search box above a table. `label` names it for screen readers; the placeholder is the visible hint.
function SearchInput({ value, onChange, label, placeholder, className = 'w-[340px]' }) {
  return (
    <label className={`flex h-10 min-w-0 shrink items-center gap-2.5 rounded-[10px] border border-[#e7e5e1] bg-white px-[14px] focus-within:border-brand ${className}`}>
      <img src={searchIcon} alt="" className="shrink-0" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        className="min-w-0 flex-1 bg-transparent text-[14px] text-[#1f1d1a] outline-none placeholder:text-[#7a7772] [&::-webkit-search-cancel-button]:hidden"
      />
    </label>
  )
}

export default SearchInput
