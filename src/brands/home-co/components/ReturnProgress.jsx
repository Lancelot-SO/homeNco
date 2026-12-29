import dotCurrent from '../assets/icons/return-m-dot-current-10.svg'
import dotDone from '../assets/icons/return-m-dot-done-10.svg'
import dotPending from '../assets/icons/return-m-dot-pending-10.svg'
import Icon from '../../../shared/components/Icon'

const dots = { done: dotDone, current: dotCurrent, pending: dotPending }
const bars = { done: 'bg-[#027a48]', current: 'bg-[#111]', pending: 'bg-line' }
const stateText = { done: 'Done', current: 'In progress', pending: 'Not started' }

// Return timeline: a dotted list on mobile, progress bars side by side in a card on desktop.
// `steps` comes from returnTimeline() in data/returns.js.
function ReturnProgress({ steps }) {
  return (
    <section aria-labelledby="return-progress-title" className="flex w-full flex-col lg:gap-[18px] lg:rounded-[14px] lg:border lg:border-line lg:p-6">
      <h2 id="return-progress-title" className="sr-only text-[18px] leading-[1.5] font-semibold text-[#111] lg:not-sr-only">
        Return progress
      </h2>
      <ol className="flex flex-col gap-3 lg:flex-row">
        {steps.map((step) => {
          const pending = step.state === 'pending'
          return (
            <li key={step.id} aria-current={step.state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 items-start gap-3 lg:flex-col lg:gap-2">
              <Icon src={dots[step.state]} className="lg:hidden" />
              <span aria-hidden className={`hidden h-1 w-full rounded-[4px] lg:block ${bars[step.state]}`} />
              <div className="flex min-w-0 flex-col leading-[1.5] lg:gap-2">
                <p className={`text-[14px] ${pending ? 'text-[#6b6b6b]' : 'font-semibold text-[#111]'}`}>
                  {step.label}
                  <span className="sr-only">: {stateText[step.state]}</span>
                </p>
                <p className="text-[12px] text-[#6b6b6b]">{step.note}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default ReturnProgress
