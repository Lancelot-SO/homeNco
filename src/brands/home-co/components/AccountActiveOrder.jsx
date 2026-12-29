import { Link } from 'react-router'
import arrowWhite from '../assets/icons/account-arrow-right-white-12.svg'
import arrowInk from '../assets/icons/account-m-arrow-right-ink-14.svg'
import truckIcon from '../assets/icons/account-truck-white-13.svg'
import { orderProgress, overviewCopy } from '../data/account'
import { formatMoney } from '../data/basket'
import { arrivalLabel, itemCountLabel, orderStatuses } from '../data/orderHistory'
import { orderTotals } from '../data/orders'
import Icon from '../../../shared/components/Icon'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const button = `flex items-center gap-1 self-start rounded-[10px] bg-white px-4 py-2.5 text-[13px] leading-[1.45] font-semibold whitespace-nowrap text-[#111] transition-colors hover:bg-[#f5f5f5] lg:absolute lg:top-[300px] lg:left-8 lg:gap-2 lg:py-2 lg:pr-2 lg:pl-5 lg:text-[14px] lg:leading-none lg:text-[#1f1d1a] ${focus}`
const shell = 'relative flex flex-col gap-1.5 overflow-hidden rounded-[14px] bg-[#111] p-5 text-white lg:h-[380px] lg:w-[39.6%] lg:shrink-0 lg:p-0'
const copy = 'flex flex-col gap-1.5 lg:absolute lg:top-8 lg:right-0 lg:w-[300px] lg:max-w-[calc(100%-32px)] lg:items-start lg:gap-2.5'
const title = 'text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] lg:text-[32px] lg:leading-[1.12] lg:font-bold'

function Arrow() {
  return (
    <>
      <Icon src={arrowInk} className="lg:hidden" />
      <span className="hidden size-8 items-center justify-center rounded-full bg-brand lg:flex">
        <Icon src={arrowWhite} />
      </span>
    </>
  )
}

// The dark card at the top of the account overview: the order that is on its way, or an invitation to shop.
function AccountActiveOrder({ order }) {
  if (!order) {
    const empty = overviewCopy.noActiveOrder
    return (
      <section aria-labelledby="account-active-order" className={shell}>
        <div className={copy}>
          <p className="text-[13px] leading-[1.45] font-medium lg:text-[14px] lg:leading-[1.4]">{empty.status}</p>
          <h2 id="account-active-order" className={title}>
            {empty.title}
          </h2>
          <p className="text-[13px] leading-[1.45] text-[#c4c4c4] lg:text-white/80">{empty.text}</p>
        </div>
        <Link to="/shop" className={button}>
          {empty.action}
          <Arrow />
        </Link>
      </section>
    )
  }

  const [headline, window] = arrivalLabel(order).split(', ')
  return (
    <section aria-labelledby="account-active-order" className={shell}>
      <div className={copy}>
        <p className="flex items-center gap-1.5 text-[13px] leading-[1.45] font-medium lg:rounded-[10px] lg:bg-brand lg:py-[5px] lg:pr-3 lg:pl-2.5 lg:text-[14px] lg:leading-[1.4]">
          <Icon src={truckIcon} className="hidden lg:block" />
          {orderStatuses[order.status]?.label ?? 'In progress'}
        </p>
        <h2 id="account-active-order" className={title}>
          {headline}
          {window && (
            <>
              <span className="lg:hidden">, </span>
              <span className="lg:block">{window}</span>
            </>
          )}
        </h2>
        <p className="text-[13px] leading-[1.45] text-[#c4c4c4] lg:text-white/80">
          <span className="hidden lg:inline">Order </span>
          <Link to={`/orders/${order.id}`} className={`rounded-[4px] hover:underline ${focus}`} aria-label={`View details of order ${order.id}`}>
            {order.id}
          </Link>{' '}
          · {itemCountLabel(order)} · {formatMoney(orderTotals(order).total)}
        </p>
        <div aria-hidden className="hidden h-1.5 w-full overflow-hidden rounded-[4px] bg-white/20 lg:block">
          <div className="h-full rounded-[4px] bg-[#e3a400]" style={{ width: `${(orderProgress[order.status] ?? 0.3) * 100}%` }} />
        </div>
      </div>
      <Link to={`/track-order?order=${order.id}`} className={button}>
        Track live
        <Arrow />
      </Link>
    </section>
  )
}

export default AccountActiveOrder
