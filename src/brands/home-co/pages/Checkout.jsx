import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useCheckout } from '../checkout/checkout'
import { useReferrals } from '../account/referrals'
import CheckoutDeliveryOptions from '../components/CheckoutDeliveryOptions'
import CheckoutEmpty from '../components/CheckoutEmpty'
import { CheckoutCheckbox, CheckoutField } from '../components/CheckoutField'
import CheckoutPaymentOptions from '../components/CheckoutPaymentOptions'
import CheckoutSection from '../components/CheckoutSection'
import CheckoutSteps from '../components/CheckoutSteps'
import { CheckoutStickyBar, CheckoutSummary } from '../components/CheckoutSummary'
import {
  checkoutTotals,
  availablePaymentOptions,
  citiesIn,
  deliversTo,
  formatMoney,
  getDeliveryOptions,
  getPaymentOption,
  regions,
  sectionFields,
  validateCheckout,
} from '../data/checkout'
import { useCart } from '../../../shared/context/cart'

const regionOptions = [{ value: '', label: 'Choose a region', disabled: true }, ...regions.map((region) => ({ value: region.name, label: region.name }))]

const hasErrors = (errors, section) => sectionFields[section].some((field) => errors[field])

// "3.3 Checkout" and "3.12 Card details": contact, address, delivery method and payment on one page.
function Checkout() {
  const navigate = useNavigate()
  const { hash } = useLocation()
  const { items, promo, subtotal } = useCart()
  const { details, update } = useCheckout()
  // Store credit comes off the total: keep it loaded for the signed-in shopper.
  useReferrals()
  const { contact, delivery, payment } = details

  const found = validateCheckout(details)
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  // Mobile only: a completed section folds down to a one-line summary until "Edit" is tapped.
  const [open, setOpen] = useState(() => ({
    contact: hash === '#contact' || hasErrors(found, 'contact'),
    address: hash === '#address' || hasErrors(found, 'address'),
  }))

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  if (items.length === 0) return <CheckoutEmpty />

  const deliveryOptions = getDeliveryOptions(subtotal)
  const deliveryOption = deliveryOptions.find((option) => option.id === delivery.method)
  const paymentOption = getPaymentOption(payment)
  const totals = checkoutTotals({ items, promo, fee: deliveryOption?.fee ?? 0 })
  // A method chosen earlier may no longer fit: switched off, or pay on delivery outside Accra or over its limit.
  const payable = availablePaymentOptions({ region: delivery.region, total: totals.total })
  const errors = paymentOption && !payable.includes(paymentOption) ? { ...found, paymentMethod: `${paymentOption.name} isn’t available for this order. Choose another way to pay.` } : found

  const visible = Object.fromEntries(Object.entries(errors).filter(([field]) => submitted || touched[field]))
  const touch = (...fields) => setTouched((current) => ({ ...current, ...Object.fromEntries(fields.map((field) => [field, true])) }))
  const text = (section, field, name = field) => ({
    value: details[section][field],
    onChange: (event) => update({ [section]: { [field]: event.target.value } }),
    onBlur: () => touch(name),
    error: visible[name],
  })

  const closeSection = (section) => {
    touch(...sectionFields[section])
    if (!hasErrors(errors, section)) setOpen((current) => ({ ...current, [section]: false }))
  }

  const setRegion = (event) => {
    const region = event.target.value
    const patch = { region }
    // Same-day delivery only runs in Greater Accra; fall back to standard elsewhere.
    if (!deliversTo(deliveryOption ?? {}, region)) patch.method = 'standard'
    update({ delivery: patch })
  }


  const submit = () => {
    setSubmitted(true)
    const firstError = Object.keys(sectionFields).find((section) => hasErrors(errors, section))
    if (firstError || Object.keys(errors).length) {
      setOpen({ contact: hasErrors(errors, 'contact') || open.contact, address: hasErrors(errors, 'address') || open.address })
      document.getElementById(firstError ?? 'payment')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    update({ mode: details.mode ?? 'guest', delivery: { fee: deliveryOption.fee } })
    navigate('/checkout/review')
  }

  const payWith = paymentOption?.payWith ?? ''
  const doneButton = (section) => (
    <button
      type="button"
      onClick={() => closeSection(section)}
      className="self-start rounded-[10px] border border-line px-4 py-2 text-[13px] font-semibold text-[#111] hover:bg-[#f5f5f5] lg:hidden"
    >
      Done
    </button>
  )

  return (
    <>
      <CheckoutSteps title="Checkout" />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
        className="mx-auto flex max-w-[1728px] items-start gap-4 px-3 pt-3 pb-[140px] lg:px-14 lg:pt-9 lg:pb-24"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 lg:gap-3">
          <CheckoutSection
            id="contact"
            title="Contact"
            collapsed={!open.contact}
            summary={[contact.email, contact.phone].filter(Boolean).join(' · ')}
            onEdit={() => setOpen({ ...open, contact: true })}
            aside={
              details.mode === 'account' ? (
                'Signed in'
              ) : (
                <Link to="/checkout/start" className="hover:underline">
                  Have an account? Sign in
                </Link>
              )
            }
          >
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start">
              <CheckoutField className="flex-1" label="Email address" type="email" autoComplete="email" placeholder="ama@example.com" {...text('contact', 'email')} />
              <CheckoutField className="flex-1" label="Phone / WhatsApp" type="tel" autoComplete="tel" placeholder="+233 24 123 4567" {...text('contact', 'phone')} />
            </div>
            <CheckoutCheckbox checked={contact.whatsappUpdates} onChange={(whatsappUpdates) => update({ contact: { whatsappUpdates } })}>
              Send order and delivery updates to WhatsApp
            </CheckoutCheckbox>
            {doneButton('contact')}
          </CheckoutSection>

          <CheckoutSection
            id="address"
            title="Delivery address"
            collapsed={!open.address}
            summary={[[delivery.address, delivery.city].filter(Boolean).join(', '), delivery.gps].filter(Boolean).join(' · ')}
            onEdit={() => setOpen({ ...open, address: true })}
          >
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start">
              <CheckoutField className="flex-1" label="Full name" autoComplete="name" placeholder="Ama Mensah" {...text('contact', 'name')} />
              <CheckoutField
                className="flex-1"
                label="Region"
                autoComplete="address-level1"
                options={regionOptions}
                value={delivery.region}
                onChange={setRegion}
                onBlur={() => touch('region')}
                error={visible.region}
              />
            </div>
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-start">
              <CheckoutField className="flex-1" label="City / area" autoComplete="address-level2" placeholder="East Legon" list="checkout-cities" {...text('delivery', 'city')} />
              <datalist id="checkout-cities">
                {citiesIn(delivery.region).map((city) => (
                  <option key={city} value={city} />
                ))}
              </datalist>
              <CheckoutField
                className="flex-1"
                label="GhanaPost GPS"
                placeholder="GA-492-7413"
                hint="Helps our rider find you faster"
                {...text('delivery', 'gps')}
                onChange={(event) => update({ delivery: { gps: event.target.value.toUpperCase() } })}
              />
            </div>
            <CheckoutField label="Street, house number & landmark" autoComplete="street-address" placeholder="No. 14 Lagos Avenue, near A&C Mall" {...text('delivery', 'address')} />
            {doneButton('address')}
          </CheckoutSection>

          <CheckoutSection id="delivery" title="Delivery method">
            <CheckoutDeliveryOptions
              options={deliveryOptions}
              value={delivery.method}
              region={delivery.region}
              error={visible.deliveryMethod}
              onChange={(option) => update({ delivery: { method: option.id, fee: option.fee } })}
            />
          </CheckoutSection>

          <CheckoutSection id="payment" title="Payment" aside={<span className="hidden lg:inline">Processed securely by Paystack</span>}>
            <CheckoutPaymentOptions options={payable} payment={payment} errors={visible} onChange={(patch) => update({ payment: patch })} onBlur={touch} />
          </CheckoutSection>
        </div>

        <CheckoutSummary
          items={items}
          promo={promo}
          totals={totals}
          deliveryLabel={deliveryOption?.label ?? 'Delivery'}
          action={{ label: `Pay ${formatMoney(totals.total)} ${payWith}` }}
          terms="By paying you agree to our Terms and Returns Policy."
        />
        <CheckoutStickyBar totals={totals} action={{ label: `Pay ${payWith}` }} />
      </form>
    </>
  )
}

export default Checkout
