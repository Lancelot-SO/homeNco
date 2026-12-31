import { useState } from 'react'
import { unavailableNote, whatsAppUnavailableNote } from '../data/auth'
import { secondaryButton } from './authStyles'

// Other ways to sign in. Neither is connected yet, so each button only explains itself.
function AuthOtherWays() {
  const [note, setNote] = useState('')

  return (
    <div className="flex flex-col gap-2.5 lg:gap-5">
      <button type="button" onClick={() => setNote(unavailableNote)} className={secondaryButton}>
        Continue with Google
      </button>
      <p role="status" className={note ? 'text-[13px] leading-[1.5] text-[#6b6b6b] lg:-my-2.5' : 'sr-only'}>
        {note}
      </p>
      <button type="button" onClick={() => setNote(whatsAppUnavailableNote)} className={secondaryButton}>
        Get a one-time code on WhatsApp
      </button>
    </div>
  )
}

export default AuthOtherWays
