import { arrivalLabel, orderHistoryTimeline } from '../data/orderHistory'
import { card } from './orderHistoryStyles'

const bars = { done: 'bg-[#027a48]', current: 'bg-[#111]', pending: 'bg-line' }
const stateText = { done: 'Done', current: 'In progress', pending: 'Not started' }

// Desktop "Delivery progress" card: five bars with the time each step was reached.
function OrderDetailProgress({ order }) {
  const steps = orderHistoryTimeline(order)
  return (
    <section aria-labelledby="delivery-progress-title" className={`${card} hidden flex-col gap-[18px] p-6 lg:flex`}>
      <div className="flex items-start justify-between gap-4 leading-[1.5] font-semibold whitespace-nowrap">
        <h2 id="delivery-progress-title" className="text-[18px] text-[#111]">
          Delivery progress
        </h2>
        <p className="text-[14px] text-[#027a48]">{arrivalLabel(order)}</p>
      </div>
      <ol className="flex gap-3">
        {steps.map((step) => (
          <li key={step.id} aria-current={step.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 flex-col gap-2 leading-[1.5]">
            <span aria-hidden className={`h-1 w-full rounded-[4px] ${bars[step.state]}`} />
            <p className={`text-[14px] ${step.state === 'pending' ? 'text-[#6b6b6b]' : 'font-semibold text-[#111]'}`}>
              {step.label}
              <span className="sr-only">: {stateText[step.state]}</span>
            </p>
            <p className="text-[12px] text-[#6b6b6b]">{step.note}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default OrderDetailProgress
