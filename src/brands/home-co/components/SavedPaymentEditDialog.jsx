import { useId, useState } from 'react'
import { useAccount } from '../account/account'
import { formatExpiry } from '../data/checkout'
import { describePayment, savedExpiry, validateSavedPayment } from '../data/settings'
import { CheckoutCheckbox } from './CheckoutField'
import Dialog from './Dialog'
import { primaryButton, secondaryButton } from './overlayStyles'
import { SettingsField } from './SettingsField'

// Edit a saved method: the name on it, a card's expiry, and whether it is the default. The wallet or card
// number itself can't be changed, because only its last four digits are kept: remove it and add the new one.
// Contract: <SavedPaymentEditDialog payment={payment} onClose={fn} onSaved={fn} /> (rendered only while open)
function SavedPaymentEditDialog({ payment, onClose, onSaved }) {
  const { user, updatePayment } = useAccount()
  const titleId = useId()
  const isCard = payment.type === 'card'
  const method = describePayment(payment, user?.name)
  const [name, setName] = useState(payment.name ?? user?.name ?? '')
  const [expiry, setExpiry] = useState(formatExpiry(payment.expiry ?? ''))
  const [makeDefault, setMakeDefault] = useState(Boolean(payment.isDefault))
  const [errors, setErrors] = useState({})

  const submit = (event) => {
    event.preventDefault()
    const next = validateSavedPayment({ type: payment.type, name, expiry })
    setErrors(next)
    if (Object.keys(next).length) return
    updatePayment(payment.id, { name: name.trim(), ...(isCard && { expiry: savedExpiry(expiry) }), ...(makeDefault && { isDefault: true }) })
    onSaved()
  }

  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[20px] lg:w-[480px]">
      <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] px-5 pt-5 pb-7 lg:gap-4 lg:p-8">
        <div className="leading-[1.5]">
          <h2 id={titleId} className="text-[22px] font-semibold text-[#111] lg:text-[24px]">
            Edit {method.shortName} ···· {payment.last4}
          </h2>
          <p className="mt-1 text-[13px] text-[#6b6b6b]">To change the number, remove this method and add the new one.</p>
        </div>
        <SettingsField
          label={isCard ? 'Name on card' : 'Name on the wallet'}
          autoComplete={isCard ? 'cc-name' : 'name'}
          value={name}
          error={errors.name}
          onChange={(event) => {
            setName(event.target.value)
            setErrors((current) => ({ ...current, name: undefined }))
          }}
        />
        {isCard && (
          <SettingsField
            label="Expiry"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="MM / YY"
            value={expiry}
            error={errors.expiry}
            onChange={(event) => {
              setExpiry(formatExpiry(event.target.value))
              setErrors((current) => ({ ...current, expiry: undefined }))
            }}
          />
        )}
        {payment.isDefault ? (
          <p className="text-[13px] leading-[1.5] text-[#6b6b6b]">This is your default payment method.</p>
        ) : (
          <CheckoutCheckbox checked={makeDefault} onChange={setMakeDefault}>
            Use as my default payment method
          </CheckoutCheckbox>
        )}
        <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:justify-start lg:gap-2.5">
          <button type="submit" className={primaryButton}>
            Save changes
          </button>
          <button type="button" onClick={onClose} className={secondaryButton}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default SavedPaymentEditDialog
