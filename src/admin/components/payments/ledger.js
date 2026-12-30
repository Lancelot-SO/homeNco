// Class strings for the quieter tables of the Failed payments, Refunds and Payouts screens
// (grey header, 11px headings). Use like `table.js`: real <table>s inside a card, widths in a <colgroup>.
export const ledger = {
  table: 'w-full table-fixed border-collapse',
  headRow: 'bg-[#f5f5f5]',
  // Add padding per cell: first column `pl-5`, the rest `pr-4`, last `pr-5`.
  headCell: 'py-3 text-left text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]',
  row: 'relative border-t border-line transition-colors hover:bg-[#fbfaf9]',
  cell: 'py-[14px] text-[14px] whitespace-nowrap text-[#111]',
  strong: 'truncate text-[14px] font-semibold text-[#111]',
  sub: 'truncate text-[12px] text-[#6b6b6b]',
}
