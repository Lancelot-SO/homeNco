import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import panelImage from '../assets/images/verify-panel.png'
import AuthLayout, { AuthHeading } from '../components/AuthLayout'
import Button from '../components/Button'
import CodeInput from '../components/CodeInput'
import { textLink } from '../components/styles'
import { maskPhone, seedAdmin } from '../data/staff'
import { adminReturnPath, useAdmin } from '../session/admin'

const codeLength = 6
const resendAfter = 45
const emptyCode = () => Array(codeLength).fill('')
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// Second step of signing in: the code sent to the member of staff's WhatsApp.
function VerifySignIn() {
  const { signedIn, signIn } = useAdmin()
  const location = useLocation()
  const email = location.state?.email
  // The code lives here only; the mock accepts any six digits and never stores or sends them.
  const [digits, setDigits] = useState(emptyCode)
  const [error, setError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(resendAfter)
  const [sends, setSends] = useState(0)

  useEffect(() => {
    if (secondsLeft <= 0) return undefined
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [secondsLeft])

  if (signedIn) return <Navigate to={adminReturnPath(location.state?.from)} replace />
  // The code step only follows the email and password step.
  if (!email) return <Navigate to="/admin/sign-in" replace state={location.state} />

  const submit = (event) => {
    event.preventDefault()
    if (digits.some((digit) => !digit)) {
      setError('Enter all 6 digits of the code')
      return
    }
    setDigits(emptyCode())
    signIn({ email })
  }

  const resend = () => {
    setDigits(emptyCode())
    setError('')
    setSecondsLeft(resendAfter)
    setSends((count) => count + 1)
  }

  return (
    <AuthLayout image={panelImage}>
      <AuthHeading>
        <span id="admin-verify-title">Check your WhatsApp</span>
      </AuthHeading>
      <p id="admin-verify-intro" className="text-[14px] text-[#4a4a4a]">
        We sent a 6-digit code to {maskPhone(seedAdmin.phone)}. It expires in 5 minutes.
      </p>
      <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
        <CodeInput
          digits={digits}
          onChange={(next) => {
            setDigits(next)
            setError('')
          }}
          invalid={Boolean(error)}
          labelledBy="admin-verify-title"
          describedBy={error ? 'admin-verify-error' : 'admin-verify-intro'}
          focusKey={sends}
        />
        {error && (
          <p id="admin-verify-error" role="alert" className="-mt-2 text-[12px] font-medium text-[#b42318]">
            {error}
          </p>
        )}
        <Button type="submit" size="block">
          Verify and sign in
        </Button>
      </form>
      <p className="flex flex-wrap gap-1.5 text-[13px] text-[#4a4a4a]">
        Didn’t get it?
        {secondsLeft > 0 ? (
          <span className="font-semibold text-[#111]">Resend in {clock(secondsLeft)}</span>
        ) : (
          <button type="button" onClick={resend} className={textLink}>
            Resend code
          </button>
        )}
      </p>
      <p role="status" className="sr-only">
        {sends > 0 ? 'A new code is on its way.' : ''}
      </p>
    </AuthLayout>
  )
}

export default VerifySignIn
