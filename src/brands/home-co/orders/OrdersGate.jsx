import { Outlet } from 'react-router'
import { useOrders } from './orders'

// Order pages wait here until the shopper's orders have arrived from the database.
function OrdersGate() {
  const { loading, error, refresh } = useOrders()
  if (loading) {
    return (
      <p role="status" className="px-4 py-24 text-center text-[14px] leading-[1.5] text-[#6b6b6b] lg:py-40 lg:text-[15px]">
        Loading your orders…
      </p>
    )
  }
  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-24 text-center lg:py-40">
        <p role="alert" className="text-[15px] leading-[1.5] text-[#111]">
          We couldn’t load your orders. {error}
        </p>
        <button type="button" onClick={refresh} className="rounded-[10px] bg-brand px-5 py-3 text-[14px] leading-[1.5] font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
          Try again
        </button>
      </div>
    )
  }
  return <Outlet />
}

export default OrdersGate
