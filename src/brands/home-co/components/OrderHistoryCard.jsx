import { Link } from 'react-router'
import { formatMoney } from '../data/basket'
import { displayStatus, isInProgress, itemCountLabel, longDate, orderReturnId } from '../data/orderHistory'
import { orderTotals } from '../data/orders'
import { useOrders } from '../orders/orders'
import { useCart } from '../../../shared/context/cart'
import OrderHistoryStatus from './OrderHistoryStatus'
import { card, textLink } from './orderHistoryStyles'

const action =
  'inline-flex min-w-0 flex-1 items-center justify-center rounded-[10px] border px-4 py-2.5 text-[13px] leading-[1.5] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:flex-none lg:px-[22px] lg:py-3 lg:text-[14px]'
const primary = `${action} border-brand bg-brand text-white hover:border-[#5a2410] hover:bg-[#5a2410]`
const secondary = `${action} border-line bg-white text-[#111] hover:border-[#111]`

// Mobile labels are shorter ("Details", "Review").
function Label({ short, children }) {
  if (!short) return children
  return (
    <>
      <span className="lg:hidden">{short}</span>
      <span className="hidden lg:inline">{children}</span>
    </>
  )
}

// One order in the history list. The two actions depend on where the order is:
// in progress: track + details; return open: view return + details; otherwise buy again + review or details.
function OrderHistoryCard({ order }) {
  const { getOrderReturn } = useOrders()
  const { addItem } = useCart()
  const orderReturn = getOrderReturn(order.id)
  const status = displayStatus(order, orderReturn)
  const detailsTo = `/orders/${order.id}`
  const titleId = `order-${order.id}`

  const buyAgain = () => order.items.forEach((item) => addItem(item, { quantity: item.quantity, option: item.option }))

  const details = (
    <Link to={detailsTo} className={secondary} aria-label={`View details of order ${order.id}`}>
      <Label short="Details">View details</Label>
    </Link>
  )

  let actions
  if (isInProgress(order)) {
    actions = (
      <>
        <Link to={`/track-order?order=${order.id}`} className={primary}>
          Track order
        </Link>
        {details}
      </>
    )
  } else if (status === 'return' || status === 'returned') {
    actions = (
      <>
        <Link to={`/returns/${orderReturnId(order, orderReturn)}`} className={primary}>
          View return
        </Link>
        {details}
      </>
    )
  } else {
    const canReview = order.status === 'delivered' && !order.reviewed && order.items[0]
    actions = (
      <>
        <button type="button" onClick={buyAgain} className={primary}>
          Buy again
        </button>
        {canReview ? (
          <Link to={`/products/${order.items[0].slug}/reviews?write=1`} className={secondary}>
            <Label short="Review">Write a review</Label>
          </Link>
        ) : (
          details
        )}
      </>
    )
  }

  return (
    <li>
      <article aria-labelledby={titleId} className={`${card} flex flex-col gap-3 p-4 lg:gap-4 lg:p-6`}>
        <div className="flex items-center justify-between gap-3 lg:min-h-[100px] lg:justify-start">
          <div className="flex min-w-0 flex-col gap-0.5 leading-[1.5] whitespace-nowrap lg:flex-row lg:items-center lg:gap-3">
            <h2 id={titleId} className="text-[16px] font-semibold text-[#111] lg:text-[18px]">
              <Link to={detailsTo} className={textLink}>
                {order.id}
              </Link>
            </h2>
            <p className="text-[12px] text-[#6b6b6b] lg:text-[14px]">
              <span className="lg:hidden">{longDate(order.placedAt).slice(0, 6)}</span>
              <span className="hidden lg:inline">{longDate(order.placedAt)}</span> · {itemCountLabel(order)}
            </p>
          </div>
          <OrderHistoryStatus status={status} />
          <p className="ml-auto hidden text-[18px] leading-[1.5] font-bold whitespace-nowrap text-[#111] lg:block">{formatMoney(orderTotals(order).total)}</p>
        </div>
        <div className="flex flex-col gap-3 lg:min-h-[100px] lg:flex-row lg:items-center lg:gap-2.5">
          <div className="flex min-h-[100px] min-w-0 flex-1 items-center gap-2 lg:min-h-0 lg:gap-2.5">
            <ul aria-label="Items in this order" className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden lg:gap-2.5">
              {order.items.slice(0, 4).map((item) => (
                <li key={item.key} className="shrink-0">
                  <img src={item.image} alt={item.name} loading="lazy" className="size-[52px] rounded-[10px] bg-[#f5f5f5] object-cover lg:size-16 lg:rounded-[14px]" />
                </li>
              ))}
              {order.items.length > 4 && <li className="text-[13px] font-medium text-[#6b6b6b]">+{order.items.length - 4}</li>}
            </ul>
            <p className="text-[16px] leading-[1.5] font-bold whitespace-nowrap text-[#111] lg:hidden">{formatMoney(orderTotals(order).total)}</p>
          </div>
          <div className="flex gap-2 lg:gap-2.5">{actions}</div>
        </div>
      </article>
    </li>
  )
}

export default OrderHistoryCard
