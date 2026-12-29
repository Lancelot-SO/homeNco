import clock from '../assets/icons/checkout-clock-20.svg'
import radioOn from '../assets/icons/checkout-delivery-radio-on-16.svg'
import mobileClock from '../assets/icons/checkout-m-clock-16.svg'
import mobileMapPin from '../assets/icons/checkout-m-map-pin-16.svg'
import mobileTruck from '../assets/icons/checkout-m-truck-16.svg'
import mapPin from '../assets/icons/checkout-map-pin-20.svg'
import radioOff from '../assets/icons/checkout-radio-off-16.svg'
import truck from '../assets/icons/checkout-truck-20.svg'
import { deliversTo, feeLabel } from '../data/checkout'
import Icon from '../../../shared/components/Icon'

const icons = {
  'same-day': { desktop: clock, mobile: mobileClock },
  standard: { desktop: truck, mobile: mobileTruck },
  express: { desktop: mapPin, mobile: mobileMapPin },
}

// The mobile icons are exported in one colour each, so they are used as masks and tinted for the selected state.
function MobileIcon({ src, selected }) {
  const mask = `url("${src}") center / contain no-repeat`
  return <span aria-hidden className={`size-4 shrink-0 lg:hidden ${selected ? 'bg-[#e3a400]' : 'bg-[#1f1d1a]'}`} style={{ mask, WebkitMask: mask }} />
}

// Delivery method tiles: bordered cards on desktop, a compact segmented row on mobile.
function CheckoutDeliveryOptions({ options, value, region, onChange, error }) {
  return (
    <div>
      <div role="radiogroup" aria-label="Delivery method" className="flex items-stretch gap-1.5 lg:gap-2.5">
        {options.map((option) => {
          const selected = option.id === value
          const available = deliversTo(option, region)
          return (
            <label
              key={option.id}
              className={`flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-[14px] border border-transparent p-2.5 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand lg:gap-2 lg:p-4 ${
                selected
                  ? 'bg-[#1f1d1a] text-white lg:border-[#111] lg:bg-white lg:text-[#111] lg:shadow-[0_0_0_0.5px_#111]'
                  : 'bg-white text-[#1f1d1a] lg:border-line'
              } ${available ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
            >
              <input
                type="radio"
                name="delivery-method"
                value={option.id}
                checked={selected}
                disabled={!available}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              <MobileIcon src={icons[option.id].mobile} selected={selected} />
              <span className="hidden w-full items-start justify-between lg:flex">
                <Icon src={icons[option.id].desktop} />
                <Icon src={selected ? radioOn : radioOff} />
              </span>
              <span className="text-[14px] leading-[1.4] font-medium lg:text-[15px] lg:leading-[1.35] lg:font-semibold">
                <span className="lg:hidden">{option.shortName}</span>
                <span className="hidden lg:inline">{option.name}</span>
              </span>
              <span className={`hidden text-[12px] leading-[1.4] lg:block ${selected ? 'text-[#111]' : 'text-[#7a7772]'}`}>
                {available ? option.note : 'Greater Accra only'}
              </span>
              <span className={`text-[14px] leading-none font-bold tracking-[-0.01em] lg:text-[18px] ${option.fee ? '' : 'text-[#e3a400]'}`}>
                {feeLabel(option.fee)}
              </span>
            </label>
          )
        })}
      </div>
      {error && (
        <p role="alert" className="mt-1 px-1 text-[12px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </div>
  )
}

export default CheckoutDeliveryOptions
