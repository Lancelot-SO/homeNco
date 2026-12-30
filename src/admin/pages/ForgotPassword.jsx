import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import arrowLeft from '../assets/icons/arrow-left-14.svg'
import panelImage from '../assets/images/forgot-panel.png'
import AuthLayout, { AuthHeading } from '../components/AuthLayout'
import Button from '../components/Button'
import Field from '../components/Field'
import { textLink } from '../components/styles'
import { emailError } from '../data/staff'
import { useAdmin } from '../session/admin'

function ForgotPassword() {
  const navigate = useNavigate()
  const { sendPasswordReset } = useAdmin()
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // The link is emailed; resets by WhatsApp are not connected yet.
  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const problem = contact.trim() && !contact.includes('@') ? 'Enter your email address. Resets by WhatsApp are coming soon' : emailError(contact).replace('work email', 'email address')
    setError(problem)
    if (problem) return
    setBusy(true)
    const result = await sendPasswordReset(contact.trim())
    setBusy(false)
    if (result.error) setError(result.error)
    else navigate('/admin/sign-in', { state: { resetSent: contact.trim() } })
  }

  return (
    <AuthLayout
      image={panelImage}
      before={
        <Link to="/admin/sign-in" className={`${textLink} flex items-center gap-2 text-[13px]`}>
          <img src={arrowLeft} alt="" />
          Back to sign in
        </Link>
      }
    >
      <AuthHeading>Reset your password</AuthHeading>
      <form onSubmit={submit} noValidate className="flex w-full flex-col gap-[18px]">
        <Field
          label="Email"
          name="contact"
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          placeholder="esi@homeandco.com.gh"
          inputClassName="rounded-[12px]"
          value={contact}
          onChange={(event) => {
            setContact(event.target.value)
            setError('')
          }}
          error={error}
        />
        <Button type="submit" size="block" disabled={busy}>
          {busy ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default ForgotPassword
