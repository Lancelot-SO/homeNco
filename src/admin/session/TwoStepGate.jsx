import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Button from '../components/Button'
import TwoStepSetup from '../components/TwoStepSetup'
import { useAdmin } from './admin'
import { twoStepState, verifyCode } from './twoStep'

// The page is loaded afresh once the code is accepted, so every screen reads its data with full access.
const enter = () => window.location.reload()

function CodeForm({ factorId }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    const problem = await verifyCode(factorId, code)
    if (!problem) return enter()
    setBusy(false)
    setError(problem)
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#111]">
        Code from your authenticator app
        <input
          autoFocus
          value={code}
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
            setError('')
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          className="rounded-[10px] border border-line px-3 py-2.5 text-[18px] tracking-[0.25em] text-[#111] outline-none focus:border-[#111]"
        />
      </label>
      {error && (
        <p role="alert" className="text-[13px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy || code.length !== 6}>
        {busy ? 'Checking…' : 'Open the admin'}
      </Button>
    </form>
  )
}

// Stands between signing in and the admin: asks for the authenticator code when the account has an app, and for
// an app to be set up when the owner requires two-step of everyone. Otherwise it is not seen at all.
function TwoStepGate() {
  const { signOut } = useAdmin()
  const [state, setState] = useState(null)

  useEffect(() => {
    let active = true
    twoStepState().then(
      (found) => active && setState(found),
      // If the check itself fails, the database still refuses anything two-step protects.
      () => active && setState({ passed: true }),
    )
    return () => {
      active = false
    }
  }, [])

  if (!state) return null
  if (state.passed) return <Outlet />

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f5f5f3] p-4">
      <section className="flex w-full max-w-[440px] flex-col gap-5 rounded-[16px] border border-[#e6e6e6] bg-white p-7">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[20px] font-semibold text-[#111]">{state.factorId ? 'Two-step verification' : 'Set up two-step verification'}</h1>
          <p className="text-[13px] leading-[1.6] text-[#4a4a4a]">
            {state.factorId ? 'Enter the six-digit code from your authenticator app to open the admin.' : 'This admin requires two-step verification for everyone on the team. Set it up once to continue.'}
          </p>
        </div>
        {state.factorId ? <CodeForm factorId={state.factorId} /> : <TwoStepSetup onDone={enter} />}
        <button type="button" onClick={signOut} className="self-start text-[13px] font-medium text-[#6b6b6b] underline hover:text-[#111]">
          Sign out
        </button>
      </section>
    </main>
  )
}

export default TwoStepGate
