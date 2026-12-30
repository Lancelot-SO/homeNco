// A discount code, drawn as a dashed coupon.
function CodeChip({ children }) {
  return <span className="inline-flex rounded-[8px] border border-dashed border-brand bg-[#fff9e6] px-2.5 py-1 text-[13px] font-bold whitespace-nowrap text-[#1f1d1a]">{children}</span>
}

export default CodeChip
