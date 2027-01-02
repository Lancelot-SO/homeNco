import card from '../assets/icons/checkout-card-18.svg'
import mobileCard from '../assets/icons/checkout-m-card-16.svg'
import mobileRadioOff from '../assets/icons/checkout-radio-off-16.svg'
import radioOff from '../assets/icons/checkout-radio-off-18.svg'
import mobileRadioOn from '../assets/icons/checkout-radio-on-16.svg'
import radioOn from '../assets/icons/checkout-radio-on-18.svg'
import { CheckoutCheckbox, CheckoutField } from './CheckoutField'
import { formatCardNumber, formatCvc, formatExpiry, formatMomoNumber, getPaymentOption, paymentOptions } from '../data/checkout'
import Icon from '../../../shared/components/Icon'

const badgeTones = {
  dark: 'bg-[#111] text-white',
  red: 'bg-sale text-white',
  blue: 'bg-[#1a54b8] text-white uppercase tracking-[0.06em]',
  grey: 'bg-[#ededed] text-ink uppercase tracking-[0.06em]',
}

function CardForm({ payment, errors, onChange, onBlur }) {
  const cardValue = payment.card
  const setCard = (patch) => onChange({ card: { ...cardValue, ...patch } })
  return (
    <div className="flex flex-col gap-2.5 pt-3">
      <CheckoutField
        variant="card"
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="0000 0000 0000 0000"
        value={cardValue.number}
        onChange={(event) => setCard({ number: formatCardNumber(event.target.value) })}
        onBlur={() => onBlur('cardNumber')}
        error={errors.cardNumber}
      />
      <div className="flex items-start gap-2.5">
        <CheckoutField
          variant="card"
          className="flex-1"
          label="Expiry"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="MM / YY"
          value={cardValue.expiry}
          onChange={(event) => setCard({ expiry: formatExpiry(event.target.value) })}
          onBlur={() => onBlur('cardExpiry')}
          error={errors.cardExpiry}
        />
        <CheckoutField
          variant="card"
          className="flex-1"
          label="Cvv"
          type="password"
          inputMode="numeric"
          autoComplete="cc-csc"
          placeholder="3 digits"
          value={cardValue.cvc}
          onChange={(event) => setCard({ cvc: formatCvc(event.target.value) })}
          onBlur={() => onBlur('cardCvc')}
          error={errors.cardCvc}
        />
      </div>
      <CheckoutField
        variant="card"
        label="Name on card"
        autoComplete="cc-name"
        placeholder="As printed on the card"
        value={cardValue.name}
        onChange={(event) => setCard({ name: event.target.value })}
        onBlur={() => onBlur('cardName')}
        error={errors.cardName}
      />
      <CheckoutCheckbox small checked={payment.saveCard} onChange={(saveCard) => onChange({ saveCard })}>
        Save this card for faster checkout
      </CheckoutCheckbox>
      <p className="text-[12px] text-[#6b6b6b]">
        Your bank may ask for a one-time code (3-D Secure). Card details are handled by Paystack; we never store your full number.
      </p>
    </div>
  )
}

// Payment method list. The selected method opens its fields: a wallet number for mobile money, the card form for cards.
// `errors` holds only the messages that should be visible; `onChange(patch)` patches details.payment.
// `options` are the methods this order can use (see availablePaymentOptions).
function CheckoutPaymentOptions({ payment, errors, onChange, onBlur, options = paymentOptions }) {
  const current = getPaymentOption(payment)
  return (
    <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2.5 lg:gap-4">
      {errors.paymentMethod && (
        <p role="alert" className="text-[13px] font-medium text-sale">
          {errors.paymentMethod}
        </p>
      )}
      {options.map((option) => {
        const selected = option.id === current?.id
        return (
          <div
            key={option.id}
            className={`rounded-[14px] border bg-white p-3 has-[input[type=radio]:focus-visible]:outline-2 has-[input[type=radio]:focus-visible]:outline-offset-2 has-[input[type=radio]:focus-visible]:outline-brand lg:py-[14px] lg:pr-[18px] lg:pl-4 ${
              selected ? 'border-[#111] shadow-[0_0_0_0.5px_#111]' : 'border-line'
            }`}
          >
            <label className="flex cursor-pointer items-center gap-2.5 lg:gap-3">
              <input
                type="radio"
                name="payment-method"
                value={option.id}
                checked={selected}
                onChange={() => onChange({ method: option.method, network: option.network })}
                className="sr-only"
              />
              <Icon src={selected ? radioOn : radioOff} mobileSrc={selected ? mobileRadioOn : mobileRadioOff} />
              {option.badge ? (
                <span
                  className={`rounded-[4px] px-1.5 py-[3px] text-[11px] leading-none font-semibold whitespace-nowrap lg:rounded-[6px] lg:px-[7px] lg:py-1 ${badgeTones[option.badge.tone]}`}
                >
                  {option.badge.label}
                </span>
              ) : (
                <Icon src={card} mobileSrc={mobileCard} />
              )}
              <span className="flex min-w-0 flex-1 flex-col gap-px lg:gap-0.5">
                <span className="text-[14px] leading-[1.4] font-medium text-[#1f1d1a] lg:text-[15px] lg:leading-[1.35] lg:font-semibold">{option.name}</span>
                <span className={`text-[12px] leading-[1.4] ${selected ? 'text-[#5b5853]' : 'text-[#7a7772]'}`}>
                  {option.shortNote ? (
                    <>
                      <span className="lg:hidden">{option.shortNote}</span>
                      <span className="hidden lg:inline">{option.note}</span>
                    </>
                  ) : (
                    option.note
                  )}
                </span>
              </span>
            </label>

            {selected && option.method === 'momo' && (
              <CheckoutField
                variant="plain"
                className="mt-2.5 lg:mt-3"
                label={option.id === 'mtn' ? 'MoMo number' : `${option.name} number`}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="024 123 4567"
                value={payment.momoNumber}
                onChange={(event) => onChange({ momoNumber: formatMomoNumber(event.target.value) })}
                onBlur={() => onBlur('momoNumber')}
                error={errors.momoNumber}
                aside={<span className="hidden text-[12px] leading-[1.4] whitespace-nowrap text-[#e3a400] lg:block">You’ll get a PIN prompt</span>}
              />
            )}
            {selected && option.method === 'card' && <CardForm payment={payment} errors={errors} onChange={onChange} onBlur={onBlur} />}
          </div>
        )
      })}
    </div>
  )
}

export default CheckoutPaymentOptions
