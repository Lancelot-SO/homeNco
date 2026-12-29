import { Link } from 'react-router'
import cardIcon from '../assets/icons/account-card-white-16.svg'
import lockIcon from '../assets/icons/account-lock-16.svg'
import pinIcon from '../assets/icons/account-map-pin-16.svg'
import { useAccount } from '../account/account'
import { addressLine, overviewCopy, paymentLine } from '../data/account'
import { notificationValues, passwordAge } from '../data/settings'
import { useOrders } from '../orders/orders'
import Icon from '../../../shared/components/Icon'

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const lowerFirst = (text) => text.charAt(0).toLowerCase() + text.slice(1)

// How many of the latest orders in a row were paid with the saved method: "Used for your last 3 orders".
const paymentNote = (payment, orders) => {
  const method = payment.type === 'card' ? 'card' : 'momo'
  const streak = orders.findIndex((order) => order.details?.payment?.method !== method)
  const count = Math.min(streak === -1 ? orders.length : streak, 3)
  if (count === 0) return 'Your default at checkout'
  return count === 1 ? 'Used for your last order' : `Used for your last ${count} orders`
}

// "Your details" on the account overview: default address, saved payment, sign-in details and (mobile) WhatsApp updates.
// Desktop draws a card per entry (icon, label, value, note); mobile a row (label, one line of text).
function AccountDetails() {
  const { user, addresses, payments, settings } = useAccount()
  const { orders } = useOrders()
  const address = addresses.find((item) => item.isDefault) ?? addresses[0]
  const payment = payments.find((item) => item.isDefault) ?? payments[0]

  const details = [
    {
      id: 'address',
      label: 'Default address',
      icon: pinIcon,
      tile: 'bg-white',
      ...(address
        ? { value: `${address.name} · ${address.phone}`, note: [addressLine(address), address.gps?.replaceAll('-', '\u2011')].filter(Boolean).join(' · '), mobileText: addressLine(address), to: `/account/addresses/${address.id}/edit` }
        : { value: 'No address saved yet', note: 'Add one for faster checkout', to: '/account/addresses/new', action: 'Add' }),
    },
    {
      id: 'payment',
      label: 'Saved payment',
      icon: cardIcon,
      tile: 'bg-brand',
      ...(payment
        ? { value: paymentLine(payment), note: paymentNote(payment, orders), to: '/account/payments' }
        : { value: 'No payment method saved', note: 'Add MoMo or a card for faster checkout', to: '/account/payments', action: 'Add' }),
    },
    { id: 'security', label: 'Account & security', icon: lockIcon, tile: 'bg-white', value: user.email || user.phone, note: `Password updated ${passwordAge(settings)}`, to: '/account/settings' },
    { id: 'whatsapp', label: 'WhatsApp updates', mobileText: overviewCopy.whatsappUpdates[notificationValues(settings).orderWhatsapp ? 'on' : 'off'], to: '/account/settings', mobileOnly: true },
  ]

  return (
    <section aria-labelledby="account-details">
      <h2 id="account-details" className="text-[17px] leading-[1.45] font-semibold text-[#111] lg:sr-only">
        Your details
      </h2>
      <ul className="flex flex-col lg:flex-row lg:items-start lg:gap-3">
        {details.map((detail) => {
          const { id, label, icon, tile } = detail
          const action = detail.action ?? 'Edit'
          return (
            <li
              key={id}
              className={`relative flex items-center justify-between gap-3 border-b border-line py-[14px] lg:min-w-0 lg:flex-1 lg:flex-col lg:items-start lg:justify-start lg:gap-2.5 lg:rounded-[12px] lg:border lg:px-[22px] lg:py-5 ${detail.mobileOnly ? 'lg:hidden' : ''}`}
            >
              {icon && (
                <span className={`hidden size-[38px] items-center justify-center rounded-[10px] lg:flex ${tile}`}>
                  <Icon src={icon} />
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 lg:w-full lg:flex-none lg:gap-2.5">
                <h3 className="text-[15px] leading-[normal] font-medium text-[#111] lg:text-[12px] lg:leading-[1.4] lg:font-normal lg:text-[#7a7772]">{label}</h3>
                <p className="text-[13px] leading-[normal] text-[#6b6b6b] lg:hidden">{detail.mobileText ?? `${detail.value} · ${lowerFirst(detail.note)}`}</p>
                <p className="hidden text-[15px] leading-[1.35] font-semibold [overflow-wrap:anywhere] text-[#1f1d1a] lg:block">{detail.value}</p>
                <p className="hidden max-w-[360px] text-[12px] leading-[1.4] text-[#5b5853] lg:block">{detail.note}</p>
              </div>
              <Link
                to={detail.to}
                aria-label={`${action} ${lowerFirst(label)}`}
                className={`shrink-0 rounded-[4px] text-[14px] leading-[normal] font-semibold whitespace-nowrap text-[#111] hover:underline lg:absolute lg:top-[29px] lg:right-[22px] lg:leading-[1.4] lg:font-medium lg:text-[#1f1d1a] ${focus}`}
              >
                {action}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default AccountDetails
