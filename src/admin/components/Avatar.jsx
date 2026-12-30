const sizes = { sm: 'size-8 text-[12px]', md: 'size-9 text-[13px]', lg: 'size-16 text-[20px]' }

// Initials in a circle. `tone="brand"` is the filled version used for the signed-in member of staff.
function Avatar({ initials, size = 'sm', tone = 'soft', className = '' }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full font-bold ${sizes[size]} ${tone === 'brand' ? 'bg-brand text-white' : 'bg-[#f5f5f5] text-[#111]'} ${className}`}>
      {initials}
    </span>
  )
}

export default Avatar
