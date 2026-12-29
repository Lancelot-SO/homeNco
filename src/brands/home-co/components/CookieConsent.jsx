import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router'
import { cookieCategories, cookieCopy } from '../data/overlays'
import Dialog, { Grabber } from './Dialog'
import { primaryButton, secondaryButton, textButton } from './overlayStyles'

const desktopQuery = '(min-width: 1024px)'

const subscribeToDesktop = (onChange) => {
  const media = window.matchMedia(desktopQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const useIsDesktop = () => useSyncExternalStore(subscribeToDesktop, () => window.matchMedia(desktopQuery).matches)

function Toggle({ id, checked, disabled, onChange, labelledBy }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50 ${checked ? 'bg-brand' : 'bg-[#ccc]'}`}
    >
      <span aria-hidden="true" className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
    </button>
  )
}

// "Manage choices": one switch per cookie category.
function CookiePreferences({ consent, onSave, onClose }) {
  const [choices, setChoices] = useState({ analytics: Boolean(consent?.analytics) })

  const onSubmit = (event) => {
    event.preventDefault()
    onSave(choices)
  }

  return (
    <Dialog onClose={onClose} labelledBy="cookie-preferences-title" className="rounded-t-[24px] lg:w-[480px]">
      <form onSubmit={onSubmit} className="flex flex-col gap-4 px-5 pt-3 pb-7 lg:p-7">
        <Grabber />
        <h2 id="cookie-preferences-title" className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[22px]">
          Cookie choices
        </h2>
        {cookieCategories.map((category) => (
          <div key={category.key} className="flex items-center gap-[14px] rounded-[14px] border border-line p-[14px]">
            <div className="flex min-w-0 flex-1 flex-col leading-[1.5]">
              <p id={`cookie-${category.key}-name`} className="text-[15px] font-semibold text-[#111]">
                {category.name}
              </p>
              <p className="text-[12px] text-[#6b6b6b]">{category.description}</p>
            </div>
            <Toggle
              labelledBy={`cookie-${category.key}-name`}
              checked={category.locked ? true : choices[category.key]}
              disabled={category.locked}
              onChange={(value) => setChoices((current) => ({ ...current, [category.key]: value }))}
            />
          </div>
        ))}
        <div className="flex flex-col-reverse gap-2.5 lg:flex-row lg:justify-end">
          <button type="button" onClick={onClose} className={secondaryButton}>
            Back
          </button>
          <button type="submit" className={primaryButton}>
            Save choices
          </button>
        </div>
      </form>
    </Dialog>
  )
}

// First-visit consent: a bottom sheet over a scrim on mobile, a floating banner on desktop.
// `onDecide` receives the analytics choice; `onDismiss` hides it for this page view only.
function CookieConsent({ consent, managing, onManage, onCloseManage, onDecide, onDismiss }) {
  const isDesktop = useIsDesktop()

  if (managing) {
    return <CookiePreferences consent={consent} onSave={onDecide} onClose={onCloseManage} />
  }

  if (isDesktop) {
    return (
      <section
        aria-labelledby="cookie-consent-title"
        className="fixed bottom-6 left-1/2 z-50 flex w-[min(1141px,calc(100%-48px))] -translate-x-1/2 items-center justify-between gap-6 rounded-[14px] border border-line bg-white p-6 shadow-[0_16px_48px_0_#00000024]"
      >
        <div className="flex max-w-[640px] min-w-0 flex-1 flex-col gap-1 leading-[1.5]">
          <h2 id="cookie-consent-title" className="text-[17px] font-semibold text-[#111]">
            {cookieCopy.title}
          </h2>
          <p className="text-[14px] text-[#4a4a4a]">
            {cookieCopy.body} See our{' '}
            <Link to="/privacy" className="hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2.5">
          <button type="button" onClick={onManage} className={secondaryButton}>
            Manage choices
          </button>
          <button type="button" onClick={() => onDecide({ analytics: false })} className={secondaryButton}>
            Essential only
          </button>
          <button type="button" onClick={() => onDecide({ analytics: true })} className={primaryButton}>
            Accept all
          </button>
        </div>
      </section>
    )
  }

  return (
    <Dialog onClose={onDismiss} labelledBy="cookie-consent-title" className="rounded-t-[24px]">
      <div className="flex flex-col items-start gap-4 px-5 pt-3 pb-7">
        <Grabber />
        <h2 id="cookie-consent-title" className="text-[20px] leading-[1.5] font-semibold text-[#111]">
          {cookieCopy.title}
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#4a4a4a]">{cookieCopy.body}</p>
        <button type="button" onClick={() => onDecide({ analytics: true })} className={`w-full ${primaryButton}`}>
          Accept all
        </button>
        <button type="button" onClick={() => onDecide({ analytics: false })} className={`w-full ${secondaryButton}`}>
          Essential only
        </button>
        <button type="button" onClick={onManage} className={`text-[#111] ${textButton}`}>
          Manage choices
        </button>
      </div>
    </Dialog>
  )
}

export default CookieConsent
