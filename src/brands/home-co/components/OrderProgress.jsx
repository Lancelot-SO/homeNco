import checkIcon from '../assets/icons/order-check-16.svg'
import dotCurrent from '../assets/icons/order-m-dot-current-12.svg'
import dotPending from '../assets/icons/order-m-dot-pending-12.svg'
import packageIcon from '../assets/icons/order-package-16.svg'
import storeIcon from '../assets/icons/order-store-16.svg'
import truckIcon from '../assets/icons/order-truck-16.svg'
import dotDone from '../assets/icons/payment-dot-done-12.svg'
import { orderTimeline } from '../data/orders'
import Icon from '../../../shared/components/Icon'

const stepIcons = { payment: checkIcon, packed: packageIcon, out: truckIcon, delivered: storeIcon }
const dots = { done: dotDone, current: dotCurrent, pending: dotPending }
const bars = { done: 'bg-[#039855]', current: 'bg-[#e3a400]', pending: 'bg-[#e7e5e1]' }
const stateText = { done: 'Done', current: 'In progress', pending: 'Not started' }

// Delivery timeline: a vertical list of steps on mobile, five progress bars side by side on desktop.
function OrderProgress({ order, id }) {
  const steps = orderTimeline(order)
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-4 flex-col gap-[14px] rounded-[14px] border border-line p-4 lg:gap-5 lg:rounded-[12px] lg:px-6 lg:pt-[22px] lg:pb-6">
      <div className="flex items-center justify-between gap-3 whitespace-nowrap lg:items-start">
        <h2 id={`${id}-title`} className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:text-[22px] lg:leading-none lg:tracking-[-0.01em] lg:text-[#1f1d1a]">
          Order progress
        </h2>
        <p className="text-[12px] leading-[1.45] font-medium text-[#027a48] lg:leading-[1.4] lg:font-normal lg:text-[#128c4d]">
          Live <span className="hidden lg:inline">updates </span>on WhatsApp
        </p>
      </div>
      <ol className="flex flex-col gap-[14px] lg:flex-row lg:gap-1.5">
        {steps.map((step) => {
          const pending = step.state === 'pending'
          return (
            <li key={step.id} aria-current={step.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 items-start gap-3 lg:flex-col lg:gap-2.5">
              <Icon src={dots[step.state]} className="lg:hidden" />
              <span aria-hidden className={`hidden h-1.5 w-full rounded-[4px] lg:block ${bars[step.state]}`} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:gap-2.5">
                <p className={`flex items-center gap-2 text-[15px] leading-[1.45] lg:text-[14px] lg:leading-[1.4] lg:font-medium ${pending ? 'text-[#6b6b6b] lg:text-[#7a7772]' : 'font-medium text-[#111] lg:text-[#1f1d1a]'}`}>
                  <Icon src={step.state === 'done' ? checkIcon : stepIcons[step.id]} className="hidden lg:block" />
                  {step.label}
                  <span className="sr-only">: {stateText[step.state]}</span>
                </p>
                <p className="text-[13px] leading-[1.45] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#7a7772]">{step.note}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default OrderProgress
