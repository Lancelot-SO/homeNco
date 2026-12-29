import { Link } from 'react-router'
import arrowIcon from '../assets/icons/account-arrow-right-ink-12.svg'
import { formatMoney } from '../data/basket'
import { displayStatus, isInProgress, itemCountLabel, longDate, orderReturnId, orderStatuses } from '../data/orderHistory'
import { orderTotals } from '../data/orders'
import { useOrders } from '../orders/orders'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const action = `hidden shrink-0 rounded-[10px] border px-[18px] py-2.5 text-[14px] leading-[1.4] font-medium whitespace-nowrap transition-colors lg:block ${focus}`
const primary = `${action} border-brand bg-brand text-white hover:border-[#5a2410] hover:bg-[#5a2410]`
const plain = `${action} border-transparent bg-white text-[#1f1d1a] hover:border-line`
const outlined = `${action} border-line bg-white text-[#1f1d1a] hover:border-[#111]`

// One recent order. Desktop shows one action for where the order is: track, view return, review or buy again.
function Row({ order }) {
  const { getOrderReturn } = useOrders()
  const { addItem } = useCart()
  const orderReturn = getOrderReturn(order.id)
  const status = displayStatus(order, orderReturn)
  const statusLabel = orderStatuses[status]?.label ?? status
  const total = formatMoney(orderTotals(order).total)
  const placed = `${longDate(order.placedAt)} · ${itemCountLabel(order)}`

  let button
  if (isInProgress(order)) {
    button = (
      <Link to={`/track-order?order=${order.id}`} className={primary} aria-label={`Track order ${order.id}`}>
        Track
      </Link>
    )
  } else if (status === 'return' || status === 'returned') {
    button = (
      <Link to={`/returns/${orderReturnId(order, orderReturn)}`} className={outlined}>
        View return
      </Link>
    )
  } else if (order.status === 'delivered' && !order.reviewed && order.items[0]) {
    button = (
      <Link to={`/products/${order.items[0].slug}/reviews?write=1`} className={outlined}>
        Write a review
      </Link>
    )
  } else {
    const buyAgain = () => order.items.forEach((item) => addItem(item, { quantity: item.quantity, option: item.option }))
    button = (
      <button type="button" onClick={buyAgain} className={plain} aria-label={`Buy order ${order.id} again`}>
        Buy again
      </button>
    )
  }

  return (
    <li className="flex items-center gap-3 lg:gap-5 lg:rounded-[12px] lg:border lg:border-line lg:py-3 lg:pr-4 lg:pl-3">
      <ul aria-label="Items in this order" className="flex shrink-0 gap-1.5 lg:w-[204px]">
        {order.items.slice(0, 3).map((item, index) => (
          <li key={item.key} className={index ? 'hidden lg:block' : ''}>
            <img src={item.image} alt={item.name} loading="lazy" className="size-14 rounded-[10px] bg-line object-cover lg:size-16 lg:rounded-[14px] lg:bg-[#f5f5f5]" />
          </li>
        ))}
      </ul>
      <div className="flex min-w-0 flex-1 items-center justify-between gap-3 border-b border-line py-[14px] lg:gap-5 lg:border-0 lg:py-0">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:gap-[3px]">
          <h3 className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[18px] lg:leading-none lg:font-bold lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
            <Link to={`/orders/${order.id}`} className={`rounded-[4px] hover:underline ${focus}`} aria-label={`View details of order ${order.id}`}>
              {order.id}
            </Link>
          </h3>
          <p className="text-[13px] leading-[normal] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#7a7772]">
            {placed}
            <span className="lg:hidden"> · {statusLabel}</span>
          </p>
        </div>
        <p className="hidden shrink-0 py-[5px] pr-3 pl-2.5 text-[12px] leading-[1.4] whitespace-nowrap text-[#1f1d1a] lg:block">{statusLabel}</p>
        <p className="shrink-0 text-[14px] leading-[normal] font-semibold whitespace-nowrap text-[#111] lg:text-[18px] lg:leading-none lg:font-bold lg:tracking-[-0.01em] lg:text-[#1f1d1a]">{total}</p>
        {button}
      </div>
    </li>
  )
}

// The latest orders on the account overview, with a link to the full history.
function AccountRecentOrders({ orders }) {
  return (
    <section aria-labelledby="account-recent-orders" className="flex flex-col lg:gap-3">
      <div className="flex items-center justify-between gap-4 lg:items-end">
        <h2 id="account-recent-orders" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[40px] lg:leading-none lg:tracking-[-0.03em] lg:text-[#1f1d1a]">
          Recent orders
        </h2>
        <Link to="/orders" className={`flex items-center gap-1.5 rounded-[4px] text-[13px] leading-[1.45] font-semibold whitespace-nowrap text-[#111] hover:underline lg:text-[14px] lg:leading-[1.4] lg:font-medium lg:text-[#1f1d1a] ${focus}`}>
          View all
          <Icon src={arrowIcon} className="hidden lg:block" />
        </Link>
      </div>
      {orders.length === 0 ? (
        <p className="py-[14px] text-[13px] leading-[1.45] text-[#6b6b6b] lg:rounded-[12px] lg:border lg:border-line lg:px-[22px] lg:py-5 lg:text-[14px]">
          You haven’t placed an order yet.{' '}
          <Link to="/shop" className={`rounded-[4px] font-semibold text-[#111] hover:underline ${focus}`}>
            Start shopping
          </Link>
        </p>
      ) : (
        <ul className="flex flex-col lg:gap-3">
          {orders.map((order) => (
            <Row key={order.id} order={order} />
          ))}
        </ul>
      )}
    </section>
  )
}

export default AccountRecentOrders
