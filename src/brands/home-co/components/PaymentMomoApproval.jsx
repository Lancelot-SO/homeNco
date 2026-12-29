import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import dotDoneMobile from '../assets/icons/payment-m-dot-done-10.svg'
import dotPendingMobile from '../assets/icons/payment-m-dot-pending-10.svg'
import dotWaitingMobile from '../assets/icons/payment-m-dot-waiting-10.svg'
import dotDone from '../assets/icons/payment-dot-done-12.svg'
import dotPending from '../assets/icons/payment-dot-pending-12.svg'
import dotWaiting from '../assets/icons/payment-dot-waiting-12.svg'
import phoneIconMobile from '../assets/icons/payment-m-phone-28.svg'
import phoneIcon from '../assets/icons/payment-phone-34.svg'
import { useCheckout } from '../checkout/checkout'
import { formatMoney } from '../data/basket'
import { momoNetwork } from '../data/orders'
import Icon from '../../../shared/components/Icon'
import Dialog, { Grabber } from './Dialog'
import { secondaryButton, textButton } from './overlayStyles'

// The prompt lasts two minutes; the mock wallet "approves" it after a few seconds.
const promptSeconds = 120
const approveAfterSeconds = 6

const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

const steps = [
  { label: 'Prompt sent to your phone', shortLabel: 'Prompt sent', icon: dotDone, mobileIcon: dotDoneMobile },
  { label: 'Waiting for you to approve…', shortLabel: 'Waiting for approval…', icon: dotWaiting, mobileIcon: dotWaitingMobile },
  { label: 'Order confirmed', shortLabel: 'Order confirmed', icon: dotPending, mobileIcon: dotPendingMobile, pending: true },
]

function PaymentMomoApproval({ amount, onClose, onSuccess, onFailure }) {
  const titleId = useId()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // `?pay=fail` declines the payment; `?pay=timeout` leaves the prompt unanswered until it expires.
  const outcome = searchParams.get('pay')
  const { details } = useCheckout()
  const network = momoNetwork(details.payment.network)
  const number = details.payment.momoNumber?.trim()

  const [attempt, setAttempt] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(promptSeconds)

  const handlers = useRef({ onSuccess, onFailure })
  useEffect(() => {
    handlers.current = { onSuccess, onFailure }
  })

  useEffect(() => {
    const startedAt = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      setSecondsLeft(Math.max(promptSeconds - elapsed, 0))
      if (elapsed >= promptSeconds) {
        window.clearInterval(timer)
        handlers.current.onFailure('timeout')
      } else if (elapsed >= approveAfterSeconds && outcome !== 'timeout') {
        window.clearInterval(timer)
        if (outcome === 'fail') handlers.current.onFailure('declined')
        else handlers.current.onSuccess()
      }
    }, 250)
    return () => window.clearInterval(timer)
  }, [attempt, outcome])

  const resend = () => {
    setSecondsLeft(promptSeconds)
    setAttempt((value) => value + 1)
  }

  const changeMethod = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="max-lg:rounded-t-[24px] lg:w-[480px]">
      <div className="flex flex-col items-center gap-4 px-5 pt-3 pb-8 text-center lg:gap-5 lg:p-8">
        <Grabber />
        <div className="flex size-[72px] shrink-0 items-center justify-center rounded-full border-3 border-[#e3a400] bg-[#fff7d9] lg:size-[88px]">
          <Icon src={phoneIcon} mobileSrc={phoneIconMobile} />
        </div>
        <h2 id={titleId} className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
          Approve {formatMoney(amount)} on your phone
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#4a4a4a] lg:max-w-[400px] lg:text-[15px]">
          <span className="lg:hidden">Enter your MoMo PIN on the prompt sent to {number || 'your phone'}.</span>
          <span className="hidden lg:inline">
            We’ve sent {network.article} {network.label} prompt to {number || 'your phone'}. Enter your PIN on your phone to approve the payment.
          </span>
        </p>

        <ol className="flex w-full flex-col gap-2.5 rounded-[12px] border border-line p-[14px] text-left lg:gap-3 lg:p-4">
          {steps.map((step) => (
            <li key={step.label} className={`flex items-center gap-2.5 text-[14px] leading-[1.5] ${step.pending ? 'text-[#6b6b6b]' : 'font-medium text-[#111]'}`}>
              <Icon src={step.icon} mobileSrc={step.mobileIcon} />
              <span className="lg:hidden">{step.shortLabel}</span>
              <span className="hidden lg:inline">{step.label}</span>
            </li>
          ))}
        </ol>

        <p role="timer" aria-label={`Prompt expires in ${clock(secondsLeft)}`} className="flex gap-1.5 text-[13px] leading-[1.5] text-[#6b6b6b]">
          Prompt expires in <span className="font-bold text-[#111] tabular-nums">{clock(secondsLeft)}</span>
        </p>
        <p role="status" className="sr-only">
          {attempt > 0 ? `Prompt sent again${number ? ` to ${number}` : ''}.` : ''}
        </p>

        {network.approvalHint ? (
          <div className="w-full text-[13px] leading-[1.5] lg:flex lg:flex-col lg:gap-1 lg:rounded-[14px] lg:border lg:border-line lg:p-[14px] lg:text-left">
            <p className="inline text-[#6b6b6b] lg:block lg:font-semibold lg:text-[#111]">No prompt? </p>
            <p className="inline text-[#6b6b6b] lg:block lg:text-[#4a4a4a]">
              {network.approvalHint}
              <span className="hidden lg:inline">, then approve the HOME &amp; CO. payment</span>.
            </p>
          </div>
        ) : (
          <p className="w-full text-[13px] leading-[1.5] text-[#6b6b6b]">No prompt? Check that the number is right, then resend it.</p>
        )}

        <div className="flex w-full flex-col items-center gap-4 lg:flex-row lg:items-stretch lg:gap-2.5">
          <button type="button" onClick={resend} className={`${secondaryButton} w-full lg:flex-1 lg:px-6 lg:py-[14px]`}>
            Resend prompt
          </button>
          <button type="button" onClick={changeMethod} className={`${secondaryButton} max-lg:hidden lg:flex-1 lg:px-6 lg:py-[14px]`}>
            Change method
          </button>
          <button type="button" onClick={changeMethod} className={`${textButton} text-[#111] lg:hidden`}>
            Use a different payment method
          </button>
        </div>
        <p className="hidden text-[12px] leading-[1.5] font-medium text-[#6b6b6b] lg:block">Secured by Paystack</p>
      </div>
    </Dialog>
  )
}

export default PaymentMomoApproval
