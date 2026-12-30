import { useRef, useState } from 'react'
import { Link } from 'react-router'
import checkIcon from '../assets/icons/check-white-14.svg'
import eyeIcon from '../assets/icons/eye-16.svg'
import Button from '../components/Button'
import PageHeader from '../components/PageHeader'
import StatusPill from '../components/StatusPill'
import { card, focusRing } from '../components/styles'
import { setupSteps } from '../data/setup'
import { stores } from '../data/stores'

// The store being set up: the one that is not live yet.
const store = stores.find((entry) => !entry.live) ?? stores[0]

// Go-live checklist for a new store.
function StoreSetup() {
  // Steps finished on this page (banner chosen, test order placed), on top of the ones already done.
  const [finished, setFinished] = useState([])
  const [bannerName, setBannerName] = useState('')
  const [message, setMessage] = useState(null)
  const bannerInput = useRef(null)

  const steps = setupSteps.map((step) => ({ ...step, done: step.done || finished.includes(step.id) }))
  const doneCount = steps.filter((step) => step.done).length
  const percent = Math.round((doneCount / steps.length) * 100)
  const missing = steps.filter((step) => step.required && !step.done)

  const finish = (id) => {
    setFinished((current) => [...new Set([...current, id])])
    setMessage(null)
  }

  const goLive = () =>
    setMessage(
      missing.length
        ? { tone: 'text-[#b42318]', text: `Finish the required steps first: ${missing.map((step) => step.title.toLowerCase()).join(', ')}.` }
        : { tone: 'text-[#027a48]', text: `${store.name} is ready. Going live switches on once the store is connected to the backend.` },
    )

  return (
    <>
      <PageHeader
        title={`Set up ${store.name}`}
        actions={
          <>
            <Button variant="secondary" icon={eyeIcon} href={store.storefront} target="_blank" rel="noreferrer">
              Preview store
            </Button>
            <Button onClick={goLive}>Go live</Button>
          </>
        }
      >
        {doneCount} of {steps.length} steps done. Your store goes live when the required steps are complete.
      </PageHeader>
      {message && (
        <p role="status" className={`-mt-3 text-[13px] font-medium ${message.tone}`}>
          {message.text}
        </p>
      )}
      <div className={`${card} flex flex-col gap-2 p-5`}>
        <div role="progressbar" aria-label="Store setup" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 w-full overflow-hidden rounded-[4px] bg-[#f5f5f5]">
          <div style={{ width: `${percent}%` }} className="h-full rounded-[4px] bg-brand transition-[width]" />
        </div>
        <p className="text-[12px] font-medium text-[#4a4a4a]">{percent}% complete</p>
      </div>
      <input
        ref={bannerInput}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          // The file is only named here; uploads start with the backend.
          const file = event.target.files?.[0]
          if (!file) return
          setBannerName(file.name)
          finish('banner')
        }}
      />
      <ul className={`${card} flex flex-col overflow-hidden`}>
        {steps.map((step) => {
          const completedHere = finished.includes(step.id)
          const detail = completedHere ? (step.id === 'banner' && bannerName ? `${step.doneDetail}: ${bannerName}` : step.doneDetail) : step.detail
          const { action } = step
          const variant = step.required && !step.done ? 'primary' : 'secondary'
          return (
            <li key={step.id} className="flex items-center gap-[14px] border-t border-line px-5 py-4 first:border-t-0">
              {step.done ? (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand">
                  <img src={checkIcon} alt="" />
                  <span className="sr-only">Done</span>
                </span>
              ) : (
                <span className="size-6 shrink-0 rounded-full border border-line bg-white">
                  <span className="sr-only">Not done</span>
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <p className="flex flex-wrap items-center gap-2">
                  <span className={`text-[14px] font-semibold ${step.done ? 'text-[#6b6b6b]' : 'text-[#111]'}`}>
                    {step.to ? (
                      <Link to={step.to} className={`rounded-[4px] hover:underline ${focusRing}`}>
                        {step.title}
                      </Link>
                    ) : (
                      step.title
                    )}
                  </span>
                  {step.required && !step.done && <StatusPill tone="warning">Required</StatusPill>}
                </p>
                <p className="text-[12px] text-[#6b6b6b]">{detail}</p>
              </div>
              {action.kind === 'link' && (
                <Button variant="secondary" size="sm" to={action.to} aria-label={`${action.label}: ${step.title}`}>
                  {action.label}
                </Button>
              )}
              {action.kind === 'upload' && (
                <Button variant={variant} size="sm" onClick={() => bannerInput.current?.click()} aria-label={`${step.done ? 'Replace' : action.label}: ${step.title}`}>
                  {step.done ? 'Replace' : action.label}
                </Button>
              )}
              {action.kind === 'complete' && !step.done && (
                <Button variant={variant} size="sm" onClick={() => finish(step.id)} aria-label={`${action.label}: ${step.title}`}>
                  {action.label}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default StoreSetup
