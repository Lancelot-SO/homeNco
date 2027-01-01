import { useEffect } from 'react'
import { supabase } from '../../shared/lib/supabase'

// When staff last did anything in the admin, in this browser.
const key = 'homenco.admin.lastActive'
const limit = 12 * 60 * 60 * 1000

export const forgetActivity = () => {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Storage can be unavailable; there is then nothing to forget.
  }
}

// Signs staff out of this browser after 12 hours without a click or a key press, unless Settings → Security
// has that switched off for the store. `active` is whether a member of staff is signed in.
export function useIdleSignOut(active, storeId, signOut) {
  useEffect(() => {
    if (!active) return undefined
    let stopped = false
    // Until the setting has been read nothing is recorded, so an old time is not overwritten before it is checked.
    let ready = false
    let enabled = true
    let written = 0
    const touch = () => {
      const now = Date.now()
      if (!ready || now - written < 60_000) return
      written = now
      try {
        window.localStorage.setItem(key, String(now))
      } catch {
        // Without storage the session simply lasts as long as the sign-in does.
      }
    }
    const check = () => {
      if (stopped || !ready || !enabled) return
      const last = Number(window.localStorage.getItem(key)) || 0
      if (last && Date.now() - last > limit) {
        forgetActivity()
        signOut()
      }
    }
    supabase
      .from('store_settings')
      .select('security')
      .eq('store_id', storeId)
      .maybeSingle()
      .then(({ data }) => {
        enabled = data?.security?.options?.timeout !== false
        ready = true
        check()
        touch()
      })
    const timer = window.setInterval(check, 60_000)
    window.addEventListener('pointerdown', touch)
    window.addEventListener('keydown', touch)
    return () => {
      stopped = true
      window.clearInterval(timer)
      window.removeEventListener('pointerdown', touch)
      window.removeEventListener('keydown', touch)
    }
  }, [active, storeId, signOut])
}
