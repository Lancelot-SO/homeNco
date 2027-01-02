import { useEffect, useState } from 'react'
import Button from './Button'
import { startSetup, verifyCode } from '../session/twoStep'

// Adds an authenticator app to the signed-in staff account: shows the QR code to scan, then checks the first code.
// `onDone` runs once the app is set up.
function TwoStepSetup({ onDone }) {
  const [setup, setSetup] = useState(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    startSetup().then(
      (started) => active && setSetup(started),
      () => active && setError('Could not start the setup. Reload the page and try again.'),
    )
    return () => {
      active = false
    }
  }, [])

  const submit = async (event) => {
    event.preventDefault()
    if (busy || !setup) return
    setBusy(true)
    const problem = await verifyCode(setup.factorId, code)
    setBusy(false)
    if (problem) setError(problem)
    else onDone()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <ol className="flex list-decimal flex-col gap-1 pl-5 text-[13px] leading-[1.6] text-[#4a4a4a]">
        <li>Install an authenticator app on your phone, such as Google Authenticator or Authy.</li>
        <li>In the app, scan this code (or type the key under it).</li>
        <li>Enter the six-digit code the app shows.</li>
      </ol>
      {setup ? (
        <div className="flex flex-wrap items-center gap-4">
          <img src={setup.qr} alt="QR code for your authenticator app" className="size-40 rounded-[10px] border border-line bg-white p-1" />
          <p className="min-w-0 text-[12px] break-all text-[#6b6b6b]">
            Key: <span className="font-mono text-[#111]">{setup.secret}</span>
          </p>
        </div>
      ) : (
        !error && <p className="text-[13px] text-[#6b6b6b]">Getting your code ready…</p>
      )}
      <label className="flex flex-col gap-1.5 text-[13px] font-medium text-[#111]">
        Code from the app
        <input
          value={code}
          onChange={(event) => {
            setCode(event.target.value.replace(/\D/g, '').slice(0, 6))
            setError('')
          }}
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="123456"
          className="w-40 rounded-[10px] border border-line px-3 py-2.5 text-[16px] tracking-[0.2em] text-[#111] outline-none focus:border-[#111]"
        />
      </label>
      {error && (
        <p role="alert" className="text-[13px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
      <div>
        <Button type="submit" disabled={busy || code.length !== 6 || !setup}>
          {busy ? 'Checking…' : 'Turn on two-step verification'}
        </Button>
      </div>
    </form>
  )
}

export default TwoStepSetup
