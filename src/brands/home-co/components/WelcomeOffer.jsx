import { useState } from 'react'
import closeIcon from '../assets/icons/close-17.svg'
import casserole from '../assets/images/welcome-offer-casserole.png'
import { parseContact, welcomeOffer } from '../data/overlays'
import { subscribe } from '../data/signups'
import Icon from '../../../shared/components/Icon'
import Dialog from './Dialog'
import { primaryButton, textButton } from './overlayStyles'

function WelcomeOffer({ onClose, onClaim }) {
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [claimed, setClaimed] = useState(null)

  // The contact joins the list and the code is shown straight away, since no message is sent.
  const onSubmit = async (event) => {
    event.preventDefault()
    const parsed = parseContact(contact)
    if (!parsed) {
      setError('Enter a valid email address or WhatsApp number.')
      return
    }
    setError('')
    const failed = await subscribe(parsed.value, 'welcome')
    if (failed) {
      setError(failed)
      return
    }
    setClaimed(parsed)
    onClaim()
  }

  return (
    <Dialog onClose={onClose} labelledBy="welcome-offer-title" className="rounded-t-[20px] lg:flex lg:w-[780px] lg:items-stretch">
      <div className="px-5 pt-5 lg:w-[360px] lg:shrink-0 lg:p-0">
        <div className="relative h-[160px] overflow-hidden rounded-[14px] lg:h-full lg:min-h-[487px] lg:rounded-none">
          <img src={casserole} alt="" className="absolute inset-0 size-full max-w-none object-cover" />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-start gap-[14px] px-5 pt-[14px] pb-7 lg:justify-center lg:p-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="hidden rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:block"
        >
          <Icon src={closeIcon} />
        </button>
        <p className="hidden text-[14px] leading-[1.5] font-semibold text-[#6b6b6b] lg:block">{welcomeOffer.eyebrow}</p>

        {claimed ? (
          <>
            <h2 id="welcome-offer-title" className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[32px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              {welcomeOffer.successTitle}
            </h2>
            <p role="status" className="text-[14px] leading-[1.5] break-words text-[#4a4a4a] lg:text-[15px]">
              Enter <strong className="font-semibold text-[#111]">{welcomeOffer.code}</strong> at checkout for GHS 50 off your first order over GHS 300.
            </p>
            <button type="button" onClick={onClose} className={`w-full ${primaryButton}`}>
              Continue shopping
            </button>
          </>
        ) : (
          <>
            <h2 id="welcome-offer-title" className="text-[24px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111] lg:text-[32px] lg:leading-[1.1] lg:tracking-[-0.02em]">
              {welcomeOffer.title}
            </h2>
            <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:text-[15px]">
              <span className="lg:hidden">{welcomeOffer.mobileBody}</span>
              <span className="hidden lg:inline">{welcomeOffer.body}</span>
            </p>
            <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-[14px]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="welcome-offer-contact" className="text-[12px] leading-[normal] font-medium text-[#6b6b6b] lg:leading-[1.5]">
                  {welcomeOffer.fieldLabel}
                </label>
                <input
                  id="welcome-offer-contact"
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  value={contact}
                  onChange={(event) => {
                    setContact(event.target.value)
                    setError('')
                  }}
                  placeholder={welcomeOffer.placeholder}
                  aria-invalid={error ? 'true' : undefined}
                  aria-describedby={error ? 'welcome-offer-error' : undefined}
                  className={`w-full rounded-[10px] border bg-white p-[14px] text-[15px] leading-[normal] text-ink outline-none placeholder:text-[#6b6b6b] focus:border-brand lg:px-4 lg:leading-[1.5] ${error ? 'border-sale' : 'border-line'}`}
                />
                {error && (
                  <p id="welcome-offer-error" role="alert" className="text-[12px] leading-[1.5] text-sale">
                    {error}
                  </p>
                )}
              </div>
              <button type="submit" className={`w-full ${primaryButton}`}>
                {welcomeOffer.submitLabel}
              </button>
            </form>
            <button type="button" onClick={onClose} className={`self-center text-[#6b6b6b] lg:self-start ${textButton}`}>
              {welcomeOffer.dismissLabel}
            </button>
            <p className="hidden text-[12px] leading-[1.5] text-[#6b6b6b] lg:block">{welcomeOffer.terms}</p>
          </>
        )}
      </div>
    </Dialog>
  )
}

export default WelcomeOffer
