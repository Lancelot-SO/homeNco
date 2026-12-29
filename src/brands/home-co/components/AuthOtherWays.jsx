import { useState } from 'react'
import { useNavigate } from 'react-router'
import { isGhanaPhone, unavailableNote } from '../data/auth'
import { secondaryButton } from './authStyles'

// Other ways to sign in. `phone` (when it is a valid number) is handed to the WhatsApp code screen in router state.
function AuthOtherWays({ phone }) {
  const navigate = useNavigate()
  const [note, setNote] = useState('')

  const whatsApp = () => navigate('/account/whatsapp-code', { state: isGhanaPhone(phone) ? { phone } : null })

  return (
    <div className="flex flex-col gap-2.5 lg:gap-5">
      {/* No third-party sign-in in this mock: the button only explains itself. */}
      <button type="button" onClick={() => setNote(unavailableNote)} className={secondaryButton}>
        Continue with Google
      </button>
      <p role="status" className={note ? 'text-[13px] leading-[1.5] text-[#6b6b6b] lg:-my-2.5' : 'sr-only'}>
        {note}
      </p>
      <button type="button" onClick={whatsApp} className={secondaryButton}>
        Get a one-time code on WhatsApp
      </button>
    </div>
  )
}

export default AuthOtherWays
