const tracks = {
  // Rounded bars on the overview cards.
  pill: { track: 'rounded-full bg-[#efeeeb]', fill: 'rounded-full' },
  // Squarer bars inside the report tables.
  bar: { track: 'rounded-[4px] bg-[#f5f5f5]', fill: 'rounded-[4px]' },
}

// A share out of 100 drawn as a filled track. Decorative: put the figure it stands for in text beside it.
function ShareBar({ share, variant = 'bar', color, className = 'w-full' }) {
  const style = tracks[variant]
  return (
    <span aria-hidden="true" className={`block h-2 shrink-0 overflow-hidden ${style.track} ${className}`}>
      <span style={{ width: `${share}%`, backgroundColor: color }} className={`block h-2 min-w-1 bg-brand ${style.fill}`} />
    </span>
  )
}

export default ShareBar
