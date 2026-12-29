import checkIcon from '../assets/icons/order-check-16.svg'
import packageIcon from '../assets/icons/order-package-16.svg'
import storeIcon from '../assets/icons/order-store-16.svg'
import truckIcon from '../assets/icons/track-truck-16.svg'
import Icon from '../../../shared/components/Icon'

const stepIcons = { placed: checkIcon, payment: checkIcon, packed: packageIcon, out: truckIcon, delivered: storeIcon }
const bars = { done: 'bg-[#039855]', current: 'bg-[#e3a400]', pending: 'bg-[#e7e5e1]' }
const stateText = { done: 'Done', current: 'In progress', pending: 'Not started' }

// The five delivery steps as bars. Desktop only: on mobile the updates list tells the same story.
function TrackProgress({ steps }) {
  return (
    <section aria-labelledby="track-progress-title" className="hidden flex-col gap-[18px] rounded-[12px] border border-line bg-white px-6 pt-[22px] pb-6 lg:flex">
      <h2 id="track-progress-title" className="text-[20px] leading-none font-semibold tracking-[-0.01em] text-[#1f1d1a]">
        Progress
      </h2>
      <ol className="flex gap-1.5">
        {steps.map((step) => (
          <li key={step.id} aria-current={step.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 flex-col gap-2.5">
            <span aria-hidden className={`h-1.5 w-full rounded-[4px] ${bars[step.state]}`} />
            <p className={`flex items-center gap-2 text-[14px] leading-[1.4] font-medium ${step.state === 'pending' ? 'text-[#7a7772]' : 'text-[#1f1d1a]'}`}>
              <Icon src={step.state === 'done' ? checkIcon : stepIcons[step.id]} />
              <span className="truncate">{step.label}</span>
              <span className="sr-only">: {stateText[step.state]}</span>
            </p>
            <p className="text-[12px] leading-[1.4] text-[#7a7772]">{step.note}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TrackProgress
