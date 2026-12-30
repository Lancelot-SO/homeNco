import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import panelImage from '../assets/images/sign-in-panel.png'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import Field from '../components/Field'
import { textLink } from '../components/styles'
import { emailError } from '../data/staff'
import { adminReturnPath, useAdmin } from '../session/admin'

function SignIn() {
  const { signedIn } = useAdmin()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  // The password stays in this component's state only: the mock never checks, stores or sends it.
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  if (signedIn) return <Navigate to={adminReturnPath(location.state?.from)} replace />

  const submit = (event) => {
    event.preventDefault()
    const next = { email: emailError(email), password: password ? '' : 'Enter your password' }
    setErrors(next)
    if (next.email || next.password) return
    setPassword('')
    // Staff sign-ins are confirmed with a WhatsApp code.
    navigate('/admin/verify', { state: { email: email.trim(), from: location.state?.from } })
  }

  const edit = (field, setValue) => (event) => {
    setValue(event.target.value)
    if (errors[field]) setErrors((current) => ({ ...current, [field]: '' }))
  }

  return (
    <AuthLayout image={panelImage} gap="gap-4">
      <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111]">Sign in</h1>
      <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">For store staff only.</p>
      {location.state?.resetSent && (
        <p role="status" className="w-full rounded-[10px] bg-[#e8f7ee] px-[14px] py-[11px] text-[13px] font-medium text-[#027a48]">
          Reset link sent to {location.state.resetSent}. Follow it, then sign in with your new password.
        </p>
      )}
      <form onSubmit={submit} noValidate className="flex w-full flex-col items-start gap-4">
        <Field
          label="Work email"
          size="lg"
          className="w-full"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="owner@homeandco.com.gh"
          value={email}
          onChange={edit('email', setEmail)}
          error={errors.email}
        />
        <Field
          label="Password"
          size="lg"
          className="w-full"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={edit('password', setPassword)}
          error={errors.password}
        />
        <Link to="/admin/forgot-password" className={`${textLink} text-[13px]`}>
          Forgot password?
        </Link>
        <Button type="submit" className="w-full px-4 py-[15px] text-[15px] leading-[1.5]" size={null}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}

export default SignIn
