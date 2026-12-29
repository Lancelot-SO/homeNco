import truckMobileIcon from '../assets/icons/basket-m-truck-green-15.svg'
import truckIcon from '../assets/icons/basket-truck-16.svg'
import { deliveryArea, deliveryEstimate, formatMoney } from '../data/basket'
import Icon from '../../../shared/components/Icon'

// Progress towards free delivery, shown above the basket lines.
function BasketDelivery({ totals }) {
  const { freeDelivery, toFreeDelivery, deliveryProgress } = totals
  const more = `Add ${formatMoney(toFreeDelivery)} more for free delivery to ${deliveryArea}`

  return (
    <div className="flex flex-col gap-2 rounded-[10px] border border-line bg-white px-[14px] py-3 lg:gap-2.5 lg:rounded-[12px] lg:px-6 lg:py-5">
      <p className={`flex items-center gap-2 text-[14px] leading-[1.4] font-medium lg:text-[#1f1d1a] ${freeDelivery ? 'text-[#027a48]' : 'text-[#1f1d1a]'}`}>
        <Icon src={truckIcon} mobileSrc={truckMobileIcon} />
        {freeDelivery ? (
          <>
            <span className="lg:hidden">Free delivery to {deliveryArea} unlocked</span>
            <span className="hidden lg:inline">You’ve unlocked free delivery to {deliveryArea}</span>
          </>
        ) : (
          more
        )}
      </p>
      <div
        role="progressbar"
        aria-label="Progress towards free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(deliveryProgress * 100)}
        className="h-[5px] w-full overflow-hidden rounded-[4px] bg-line"
      >
        <div className="h-full rounded-[4px] bg-[#039855] transition-[width] duration-300" style={{ width: `${deliveryProgress * 100}%` }} />
      </div>
      <p className="hidden text-[12px] leading-[1.4] text-[#5b5853] lg:block">{deliveryEstimate}</p>
    </div>
  )
}

export default BasketDelivery
