const tones = {
  success: 'bg-[#e8f7ee] text-[#027a48]',
  warning: 'bg-[#fffaeb] text-[#b54708]',
  info: 'bg-[#eff8ff] text-[#175cd3]',
  danger: 'bg-[#fff1f1] text-[#a80000]',
  neutral: 'bg-[#efeeeb] text-[#5b5853]',
  highlight: 'bg-[#fff9e6] text-[#1f1d1a]',
}

function StatusPill({ tone = 'success', className = '', children }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap ${tones[tone]} ${className}`}>{children}</span>
}

export default StatusPill
