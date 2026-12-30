import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAccount } from '../account/account'
import { deleteAccountCopy, isDeleteConfirmed } from '../data/settings'
import Dialog from './Dialog'
import { secondaryButton } from './overlayStyles'
import { SettingsField } from './SettingsField'

// "5.13 Delete account": a sheet on mobile, a modal on desktop.
// Contract: <DeleteAccountDialog onClose={fn} /> (rendered only while open)
// The delete button stays disabled until DELETE is typed; confirming deletes the account, which sends the shopper home.
function DeleteAccountDialog({ onClose }) {
  const { deleteAccount } = useAccount()
  const navigate = useNavigate()
  const [typed, setTyped] = useState('')
  const titleId = useId()
  const confirmed = isDeleteConfirmed(typed)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!confirmed || busy) return
    setBusy(true)
    const result = await deleteAccount()
    if (result.error) {
      setBusy(false)
      setError(result.error)
      return
    }
    navigate('/')
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[20px] lg:w-[480px]">
      <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] px-5 pt-5 pb-7 lg:gap-4 lg:p-8">
        <div aria-hidden="true" className="hidden size-12 items-center justify-center rounded-[10px] bg-[#fcf0ed] text-[20px] leading-[1.5] font-bold text-sale lg:flex">
          !
        </div>
        <h2 id={titleId} className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
          {deleteAccountCopy.title}
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#4a4a4a]">
          <span className="lg:hidden">{deleteAccountCopy.mobileBody}</span>
          <span className="hidden lg:inline">{deleteAccountCopy.body}</span>
        </p>
        <SettingsField
          label={deleteAccountCopy.confirmLabel}
          placeholder="Delete"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          error={error}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:justify-start lg:gap-2.5">
          <button
            type="submit"
            disabled={!confirmed || busy}
            className="inline-flex items-center justify-center rounded-[10px] bg-sale px-5 py-[15px] text-[15px] leading-[1.5] font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#912018] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sale disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-sale lg:px-[22px] lg:py-[13px] lg:text-[14px]"
          >
            Delete account
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            Keep my account
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default DeleteAccountDialog
