import { Link, Navigate } from 'react-router'
import checkIconMobile from '../assets/icons/order-m-check-white-21.svg'
import checkIcon from '../assets/icons/order-check-white-26.svg'
import { useCheckout } from '../checkout/checkout'
import MobilePageBar from '../components/MobilePageBar'
import OrderDetails from '../components/OrderDetails'
import OrderProgress from '../components/OrderProgress'
import OrderReferral from '../components/OrderReferral'
import ProductRecommendations from '../components/ProductRecommendations'
import { formatMoney, lineDetail } from '../data/basket'
import { isPaid, orderLineSpec, youMightAlsoLike } from '../data/orders'
import Icon from '../../../shared/components/Icon'

const button =
  'inline-flex items-center justify-center rounded-[10px] px-5 py-4 text-[15px] leading-[normal] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:py-[11px] lg:text-[14px] lg:leading-none'

const progressId = 'order-progress'

// The "thank you" page after checkout. Shows the order just placed; opened without one, it goes to the home page.
function OrderConfirmation() {
  const { lastOrder } = useCheckout()
  if (!lastOrder) return <Navigate to="/" replace />
  const order = lastOrder
  const { contact } = order.details
  const firstName = contact.name?.trim().split(/\s+/)[0]
  const sentTo = [contact.email && `the receipt to ${contact.email}`, contact.phone && `updates to WhatsApp ${contact.phone}`].filter(Boolean).join(' and ')

  return (
    <>
      <MobilePageBar title="Order confirmed" backTo="/shop" />
      <div className="flex flex-col gap-5 px-4 pt-2 pb-10 lg:gap-3 lg:px-14 lg:pt-4 lg:pb-0">
        <section aria-labelledby="order-confirmed-title" className="flex flex-col items-start gap-[14px] rounded-[12px] border border-line p-5 lg:gap-0 lg:p-[47px]">
          <span className="flex size-11 items-center justify-center rounded-[10px] bg-[#027a48] lg:size-14 lg:rounded-full lg:bg-[#e3a400]">
            <Icon src={checkIcon} mobileSrc={checkIconMobile} />
          </span>
          <h1 id="order-confirmed-title" className="text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:mt-6 lg:text-[40px] lg:leading-[1.12]">
            {firstName ? `Thank you, ${firstName}.` : 'Thank you.'}
          </h1>
          <p className="text-[15px] leading-[1.45] text-[#4a4a4a] lg:mt-3 lg:max-w-[490px] lg:text-[14px] lg:leading-[1.5] lg:text-[#111]">
            {isPaid(order) ? `Order ${order.id} is confirmed.` : `We’ve received order ${order.id}. We’ll start packing as soon as your payment arrives.`}
            {isPaid(order) && sentTo && ` We’ve sent ${sentTo}.`}
          </p>
          <div className="flex w-full flex-col gap-[14px] lg:mt-6 lg:w-auto lg:flex-row lg:gap-2.5">
            <a href={`#${progressId}`} className={`${button} bg-brand text-white hover:bg-[#5a2410] lg:bg-[#111] lg:hover:bg-[#333]`}>
              Track my order
            </a>
            <Link to="/shop" className={`${button} border border-line bg-white text-[#111] hover:border-[#111]`}>
              Continue shopping
            </Link>
          </div>
        </section>

        <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-3">
          <div className="flex flex-col gap-5 lg:gap-3">
            <OrderProgress order={order} id={progressId} />

            <section aria-labelledby="order-items-title" className="flex flex-col gap-1 lg:gap-3 lg:rounded-[12px] lg:border lg:border-line lg:px-6 lg:py-[22px]">
              <h2 id="order-items-title" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[22px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
                In this order
              </h2>
              <ul className="flex flex-col gap-1 lg:gap-3">
                {order.items.map((item) => (
                  <li key={item.key} className="flex items-center gap-3 lg:gap-[14px] lg:rounded-[14px] lg:border lg:border-line lg:py-2.5 lg:pr-4 lg:pl-2.5">
                    <span aria-hidden className="size-14 shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] lg:size-16 lg:rounded-[14px]">
                      <img src={item.image} alt="" loading="lazy" className="size-full object-cover mix-blend-multiply" />
                    </span>
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-3 border-b border-line py-[14px] lg:gap-[14px] lg:border-0 lg:py-0">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <Link to={item.to} className="text-[15px] leading-[normal] font-medium text-[#111] hover:text-brand lg:leading-[1.35] lg:font-semibold lg:text-[#1f1d1a]">
                          {lineDetail(item).name}
                        </Link>
                        <p className="text-[13px] leading-[normal] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#7a7772]">{orderLineSpec(item)}</p>
                      </div>
                      <p className="text-[14px] leading-[normal] font-semibold whitespace-nowrap text-[#111] lg:leading-[1.4] lg:font-medium lg:text-[#1f1d1a]">
                        {formatMoney(item.price * item.quantity)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="flex flex-col gap-5 lg:gap-3">
            <OrderDetails order={order} />
            <OrderReferral />
          </div>
        </div>
      </div>
      <div className="px-4 md:pb-10 lg:px-14 lg:pb-24">
        <ProductRecommendations products={youMightAlsoLike} />
      </div>
    </>
  )
}

export default OrderConfirmation
