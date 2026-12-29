import { Link } from 'react-router'
import check from '../assets/icons/checkout-check-white-11.svg'
import mobileCheck from '../assets/icons/checkout-m-step-check-12.svg'
import Icon from '../../../shared/components/Icon'

const steps = [
  { label: 'Basket', mobileLabel: 'Basket', to: '/cart' },
  { label: 'Delivery & payment', mobileLabel: 'Details' },
  { label: 'Confirmation', mobileLabel: 'Done' },
]

const stepClass = 'flex flex-1 items-center justify-center gap-1.5 rounded-[10px] py-2 text-[14px] leading-[1.4] font-medium lg:flex-none lg:gap-2 lg:pr-4 lg:pl-[14px]'
const bulletClass = 'hidden size-5 items-center justify-center rounded-full text-[12px] font-normal lg:flex'

// Page title (desktop) and the Basket → Delivery & payment → Confirmation progress pills.
function CheckoutSteps({ title, current = 1 }) {
  return (
    <div className="mx-auto flex max-w-[1728px] items-end justify-between px-4 pt-1.5 lg:px-14 lg:pt-9">
      <h1 className="sr-only text-[40px] leading-[1.12] font-semibold tracking-[-0.015em] text-[#111] lg:not-sr-only">{title}</h1>
      <ol aria-label="Checkout progress" className="flex flex-1 gap-1 rounded-[10px] bg-[#f5f5f5] p-1 lg:flex-none">
        {steps.map((step, index) => {
          const labels = (
            <>
              <span className="lg:hidden">{step.mobileLabel}</span>
              <span className="hidden lg:inline">{step.label}</span>
            </>
          )
          if (index < current) {
            return (
              <li key={step.label} className="flex flex-1 lg:flex-none">
                <Link to={step.to ?? '/checkout'} className={`${stepClass} text-[#1f1d1a] hover:bg-white`}>
                  <Icon src={mobileCheck} className="lg:hidden" />
                  <span className={`${bulletClass} bg-[#039855]`}>
                    <Icon src={check} />
                  </span>
                  {labels}
                  <span className="sr-only"> (done)</span>
                </Link>
              </li>
            )
          }
          const active = index === current
          return (
            <li
              key={step.label}
              aria-current={active ? 'step' : undefined}
              className={`${stepClass} ${active ? 'bg-brand text-white' : 'text-[#7a7772]'}`}
            >
              <span className={`${bulletClass} ${active ? 'bg-[#e3a400] text-[#1f1d1a]' : 'bg-white text-[#7a7772]'}`}>{index + 1}</span>
              {labels}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default CheckoutSteps
