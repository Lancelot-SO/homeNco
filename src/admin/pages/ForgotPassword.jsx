import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import arrowLeft from '../assets/icons/arrow-left-14.svg'
import panelImage from '../assets/images/forgot-panel.png'
import AuthLayout, { AuthHeading } from '../components/AuthLayout'
import Button from '../components/Button'
import Field from '../components/Field'
import { textLink } from '../components/styles'
import { emailOrPhoneError } from '../data/staff'

function ForgotPassword() {
  const navigate = useNavigate()
  const [contact, setContact] = useState('')
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const problem = emailOrPhoneError(contact)
    setError(problem)
    // Nothing is sent in the mock; the sign-in screen confirms where the link would go.
    if (!problem) navigate('/admin/sign-in', { state: { resetSent: contact.trim() } })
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
          label="Email or WhatsApp"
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
        <Button type="submit" size="block">
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}

export default ForgotPassword
