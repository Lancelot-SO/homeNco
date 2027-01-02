// Two-step verification: an authenticator app (Google Authenticator, Authy…) added to a staff account through
// Supabase's multi-factor sign-in. The database applies the same rule to every admin request (migration 0025).
import { supabase } from '../../shared/lib/supabase'

// Where this session stands:
//   { passed, factorId, required }
//   passed    this session has entered a code (or needs none)
//   factorId  the staff member's authenticator app, or null when they have none
//   required  the owner requires two-step of everyone
export const twoStepState = async () => {
  const [level, factors, required] = await Promise.all([supabase.auth.mfa.getAuthenticatorAssuranceLevel(), supabase.auth.mfa.listFactors(), supabase.rpc('two_step_required')])
  if (level.error || factors.error) throw level.error ?? factors.error
  const factorId = factors.data.totp[0]?.id ?? null
  const needed = Boolean(factorId) || required.data === true
  return { passed: !needed || level.data.currentLevel === 'aal2', factorId, required: required.data === true }
}

const codeMessage = (error) => (/invalid|expired|code/i.test(error?.message ?? '') ? 'That code isn’t right. Check the app and try again.' : 'Something went wrong. Check your connection and try again.')

// Checks a six-digit code from the app. Resolves to an error message, or null when it was right.
export const verifyCode = async (factorId, code) => {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: code.replace(/\D/g, '') })
  return error ? codeMessage(error) : null
}

// Starts adding an app: { factorId, qr (an image address), secret }. Earlier attempts that were never finished are cleared.
export const startSetup = async () => {
  const { data: factors } = await supabase.auth.mfa.listFactors()
  await Promise.all((factors?.all ?? []).filter((factor) => factor.status !== 'verified').map((factor) => supabase.auth.mfa.unenroll({ factorId: factor.id })))
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `Authenticator ${Date.now()}` })
  if (error) throw error
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret }
}

// Removes the staff member's app. Resolves to an error message, or null.
export const removeApp = async (factorId) => {
  const { error } = await supabase.auth.mfa.unenroll({ factorId })
  return error ? 'Could not turn two-step verification off. Try again.' : null
}
