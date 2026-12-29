import { orderStatuses } from '../data/orderHistory'

// Status pill. `status` is a key of `orderStatuses` (see displayStatus in data/orderHistory.js).
function OrderHistoryStatus({ status, size = 'responsive' }) {
  const { label, pill } = orderStatuses[status] ?? orderStatuses.processing
  const sizes = size === 'large' ? 'px-2.5 py-[5px] text-[12px]' : 'px-2 py-1 text-[11px] lg:px-2.5 lg:py-[5px] lg:text-[12px]'
  return <span className={`inline-flex shrink-0 rounded-[10px] leading-[1.5] font-semibold whitespace-nowrap ${sizes} ${pill}`}>{label}</span>
}

export default OrderHistoryStatus
