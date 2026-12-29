import { useState } from 'react'
import { Link } from 'react-router'
import chevronDown from '../assets/icons/search-chevron-down-14.svg'
import MobilePageBar from '../components/MobilePageBar'
import OrderHistoryCard from '../components/OrderHistoryCard'
import { card, chipOff, chipOn, primaryButton, textLink } from '../components/orderHistoryStyles'
import { accountTabs, displayStatus, orderFilters, orderPeriods, ordersPerPage } from '../data/orderHistory'
import { useOrders } from '../orders/orders'
import Icon from '../../../shared/components/Icon'

const since = (months) => {
  const date = new Date()
  date.setMonth(date.getMonth() - months)
  return date
}

// Order history: status tabs, a period menu (desktop) and the orders a few at a time.
function Orders() {
  const { orders, getOrderReturn } = useOrders()
  const [filterId, setFilterId] = useState(orderFilters[0].id)
  const [periodId, setPeriodId] = useState('12m')
  const [shown, setShown] = useState(ordersPerPage)

  const period = orderPeriods.find((option) => option.id === periodId)
  const from = period.months ? since(period.months) : null
  const inPeriod = orders.filter((order) => !from || new Date(order.placedAt) >= from).map((order) => ({ order, status: displayStatus(order, getOrderReturn(order.id)) }))
  const filter = orderFilters.find((option) => option.id === filterId)
  const results = inPeriod.filter(({ status }) => filter.match(status))
  const visible = results.slice(0, shown)

  const choose = (setter) => (value) => {
    setter(value)
    setShown(ordersPerPage)
  }
  const chooseFilter = choose(setFilterId)
  const choosePeriod = choose(setPeriodId)

  return (
    <>
      <MobilePageBar title="Your orders" backTo="/" />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-8 lg:px-14 lg:pt-10 lg:pb-24">
        <header className="hidden flex-col gap-1.5 lg:flex">
          <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
            Account / <span aria-current="page">Orders</span>
          </nav>
          <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">Your orders</h1>
        </header>
        <h1 className="sr-only lg:hidden">Your orders</h1>

        <nav aria-label="Account" className="hidden gap-2 lg:flex">
          {accountTabs.map((tab) => (
            <Link key={tab.to} to={tab.to} aria-current={tab.to === '/orders' ? 'page' : undefined} className={tab.to === '/orders' ? chipOn : chipOff}>
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 lg:min-h-[100px]">
          <div role="group" aria-label="Filter orders by status" className="-mx-4 flex min-w-0 flex-1 gap-2 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:px-0">
            {orderFilters.map((option) => {
              const count = inPeriod.filter(({ status }) => option.match(status)).length
              return (
                <button key={option.id} type="button" aria-pressed={option.id === filterId} onClick={() => chooseFilter(option.id)} className={option.id === filterId ? chipOn : chipOff}>
                  {option.label}
                  <span className="hidden lg:inline">&nbsp;({count})</span>
                  <span className="sr-only lg:hidden"> ({count})</span>
                </button>
              )
            })}
          </div>
          <label className="relative hidden shrink-0 lg:block">
            <span className="sr-only">Show orders from</span>
            <select
              value={periodId}
              onChange={(event) => choosePeriod(event.target.value)}
              className={`${chipOff} cursor-pointer appearance-none lg:pr-[42px]`}
            >
              {orderPeriods.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <Icon src={chevronDown} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2" />
          </label>
        </div>

        {results.length === 0 ? (
          <div className={`${card} flex flex-col items-start gap-3 p-6 lg:p-10`}>
            <h2 className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[18px]">{orders.length === 0 ? 'You haven’t placed an order yet' : 'No orders here'}</h2>
            <p className="text-[14px] leading-[1.5] text-[#4a4a4a]">
              {filterId === 'all'
                ? 'Nothing was ordered in this period. Try a longer one, or find something new for your home.'
                : `You have no ${filter.label.toLowerCase()} orders in this period.`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {filterId !== 'all' && (
                <button type="button" onClick={() => chooseFilter('all')} className={primaryButton}>
                  Show all orders
                </button>
              )}
              <Link to="/shop" className={filterId === 'all' ? primaryButton : `${textLink} text-[14px]`}>
                Continue shopping
              </Link>
            </div>
          </div>
        ) : (
          <ul className="flex flex-col gap-5 lg:gap-8">
            {visible.map(({ order }) => (
              <OrderHistoryCard key={order.id} order={order} />
            ))}
          </ul>
        )}

        {results.length > 0 && (
          <p aria-live="polite" className="text-[14px] leading-[1.5] font-semibold text-[#111]">
            Showing {visible.length} of {results.length} {results.length === 1 ? 'order' : 'orders'}
            {visible.length < results.length && (
              <>
                {' · '}
                <button type="button" onClick={() => setShown((count) => count + ordersPerPage)} className={`${textLink} underline underline-offset-2`}>
                  Load more
                </button>
              </>
            )}
          </p>
        )}
      </div>
    </>
  )
}

export default Orders
