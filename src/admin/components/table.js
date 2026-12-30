// Class strings for the admin's data tables. Build them as real <table>s inside a card:
//   <div className={`${card} overflow-hidden`}><div className="relative overflow-x-auto"><table className={table.table}>…
// Column widths go in a <colgroup>; give the table a min-width so narrow screens scroll sideways.
// To make a whole row open something, put `after:absolute after:inset-0` on the row's main link (rows are
// `relative`) and wrap any other control in the row in `relative z-10`.
export const table = {
  table: 'w-full table-fixed border-collapse',
  headRow: 'border-b border-[#e7e5e1] bg-[#f6f5f3]',
  // Add padding per cell: first column `pl-5`, the rest `pr-[14px]`, last `pr-5`.
  headCell: 'py-3 text-left text-[12px] font-semibold whitespace-nowrap text-[#7a7772]',
  row: 'relative border-b border-[#e7e5e1] transition-colors hover:bg-[#fbfaf9]',
  cell: 'py-[14px] text-[14px] text-[#1f1d1a]',
  // Two-line cell content: a title over a muted line.
  title: 'truncate text-[14px] font-medium text-[#1f1d1a]',
  strong: 'truncate text-[14px] font-semibold text-[#1f1d1a]',
  sub: 'truncate text-[12px] text-[#7a7772]',
}
