import { useId, useState } from 'react'
import { useAccount } from '../account/account'
import { cardBrand, cardLast4, formatCardNumber, formatCvc, formatExpiry, formatMomoNumber } from '../data/checkout'
import { isSavedPayment, momoNetworks, paymentCopy, savedExpiry, validateCard, validateMomo } from '../data/settings'
import { CheckoutCheckbox } from './CheckoutField'
import Dialog from './Dialog'
import { primaryButton, secondaryButton } from './overlayStyles'
import { SettingsField } from './SettingsField'

const formatters = { number: formatCardNumber, expiry: formatExpiry, cvv: formatCvc, wallet: formatMomoNumber }

function Actions({ label, onClose }) {
  return (
    <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:justify-start lg:gap-2.5">
      <button type="submit" className={primaryButton}>
        {label}
      </button>
      <button type="button" onClick={onClose} className={secondaryButton}>
        Cancel
      </button>
    </div>
  )
}

// Network, wallet number and the name on the wallet. Only the network and last four digits are saved.
function MomoForm({ onClose, onAdded }) {
  const { user, payments, addPayment } = useAccount()
  const [values, setValues] = useState({ network: 'mtn', number: '', name: user?.name ?? '' })
  const [makeDefault, setMakeDefault] = useState(payments.length === 0)
  const [errors, setErrors] = useState({})

  const set = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const submit = (event) => {
    event.preventDefault()
    const next = validateMomo(values)
    const network = momoNetworks.find((entry) => entry.id === values.network)
    const payment = { type: 'momo', network: values.network, label: network?.shortName, last4: values.number.replace(/\D/g, '').slice(-4), name: values.name.trim(), isDefault: makeDefault }
    if (!next.number && isSavedPayment(payments, payment)) next.number = 'This wallet is already saved'
    setErrors(next)
    if (Object.keys(next).length) return
    addPayment(payment)
    onAdded()
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] lg:gap-4">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-[12px] leading-[1.5] font-medium text-[#6b6b6b]">Network</legend>
        <div className="flex flex-wrap gap-2">
          {momoNetworks.map((network) => (
            <label
              key={network.id}
              className="cursor-pointer rounded-[10px] border border-line bg-white px-4 py-[9px] text-[13px] leading-[1.5] font-medium text-[#111] has-checked:border-[#111] has-checked:bg-[#111] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input type="radio" name="momo-network" value={network.id} checked={values.network === network.id} onChange={() => set('network', network.id)} className="sr-only" />
              {network.shortName}
            </label>
          ))}
        </div>
        {errors.network && <p className="text-[12px] leading-[1.5] text-sale">{errors.network}</p>}
      </fieldset>
      <SettingsField
        label="Wallet number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        placeholder="024 123 4567"
        value={values.number}
        error={errors.number}
        onChange={(event) => set('number', formatters.wallet(event.target.value))}
      />
      <SettingsField label="Name on the wallet" autoComplete="name" value={values.name} error={errors.name} onChange={(event) => set('name', event.target.value)} />
      <CheckoutCheckbox checked={makeDefault} onChange={setMakeDefault}>
        Use as my default payment method
      </CheckoutCheckbox>
      <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">We’ll never ask for or store your MoMo PIN. You approve each payment on your phone.</p>
      <Actions label="Save wallet" onClose={onClose} />
    </form>
  )
}

// Card details are checked locally. The full number and CVV stay in this form's state and are
// dropped on submit: only the brand, last four digits, expiry and name are saved.
function CardForm({ onClose, onAdded }) {
  const { user, payments, addPayment } = useAccount()
  const [values, setValues] = useState({ number: '', expiry: '', cvv: '', name: user?.name ?? '' })
  const [makeDefault, setMakeDefault] = useState(payments.length === 0)
  const [errors, setErrors] = useState({})

  const bind = (key) => ({
    value: values[key],
    error: errors[key],
    onChange: (event) => {
      const value = formatters[key] ? formatters[key](event.target.value) : event.target.value
      setValues((current) => ({ ...current, [key]: value }))
      setErrors((current) => ({ ...current, [key]: undefined }))
    },
  })

  const submit = (event) => {
    event.preventDefault()
    const next = validateCard(values)
    const brand = cardBrand(values.number)
    const payment = { type: 'card', brand, label: brand, last4: cardLast4(values.number), expiry: savedExpiry(values.expiry), name: values.name.trim(), isDefault: makeDefault }
    if (!next.number && isSavedPayment(payments, payment)) next.number = 'This card is already saved'
    setErrors(next)
    if (Object.keys(next).length) return
    addPayment(payment)
    setValues({ number: '', expiry: '', cvv: '', name: '' })
    onAdded()
  }

  const brand = cardBrand(values.number)

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-[14px] lg:gap-4">
      <SettingsField label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" hint={brand ?? 'Visa or Mastercard'} {...bind('number')} />
      <div className="flex items-start gap-3">
        <SettingsField label="Expiry" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" className="flex-1" {...bind('expiry')} />
        <SettingsField label="CVV" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="123" className="flex-1" {...bind('cvv')} />
      </div>
      <SettingsField label="Name on card" autoComplete="cc-name" {...bind('name')} />
      <CheckoutCheckbox checked={makeDefault} onChange={setMakeDefault}>
        Use as my default payment method
      </CheckoutCheckbox>
      <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">Verified with 3-D Secure at checkout. We never store your full card number or CVV.</p>
      <Actions label="Save card" onClose={onClose} />
    </form>
  )
}

// "Add a mobile money wallet" / "Add a debit or credit card": a sheet on mobile, a modal on desktop.
// Contract: <SavedPaymentAddDialog kind="momo" | "card" onClose={fn} onAdded={fn} /> (rendered only while open)
function SavedPaymentAddDialog({ kind, onClose, onAdded }) {
  const titleId = useId()
  const Form = kind === 'card' ? CardForm : MomoForm
  return (
    <Dialog onClose={onClose} labelledBy={titleId} className="rounded-t-[20px] lg:w-[480px]">
      <div className="flex flex-col gap-[14px] px-5 pt-5 pb-7 lg:gap-4 lg:p-8">
        <h2 id={titleId} className="text-[22px] leading-[1.5] font-semibold text-[#111] lg:text-[24px]">
          {kind === 'card' ? paymentCopy.addCard.title : paymentCopy.addMomo.title}
        </h2>
        <Form onClose={onClose} onAdded={onAdded} />
      </div>
    </Dialog>
  )
}

export default SavedPaymentAddDialog
