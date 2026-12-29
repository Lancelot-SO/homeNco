import { Link } from 'react-router'
import heartIcon from '../assets/icons/basket-heart-13.svg'
import minusMobileIcon from '../assets/icons/basket-m-minus-12.svg'
import plusMobileIcon from '../assets/icons/basket-m-plus-12.svg'
import trashMobileIcon from '../assets/icons/basket-m-trash-15.svg'
import minusIcon from '../assets/icons/basket-minus-13.svg'
import plusIcon from '../assets/icons/basket-plus-13.svg'
import trashIcon from '../assets/icons/basket-trash-13.svg'
import { formatMoney, lineDetail } from '../data/basket'
import { formatPrice } from '../data/home'
import Icon from '../../../shared/components/Icon'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
const stepButton = `flex items-center justify-center rounded-[6px] p-1.5 transition-colors hover:bg-[#f5f5f5] disabled:opacity-30 disabled:hover:bg-transparent ${focusRing}`
const lineAction = `flex items-center gap-[5px] rounded-[4px] text-[12px] leading-[1.4] text-[#5b5853] hover:text-[#1f1d1a] ${focusRing}`

function Stepper({ line, name, onQuantity, className = '' }) {
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className={`shrink-0 items-center gap-1.5 rounded-[10px] bg-white px-1 lg:gap-2 lg:px-1.5 lg:py-0.5 ${className}`}>
      <button type="button" aria-label="Decrease quantity" disabled={line.quantity <= 1} onClick={() => onQuantity(line.key, line.quantity - 1)} className={stepButton}>
        <Icon src={minusIcon} mobileSrc={minusMobileIcon} />
      </button>
      <span aria-live="polite" className="min-w-[10px] text-center text-[14px] leading-[1.4] font-medium text-[#1f1d1a]">
        {line.quantity}
      </span>
      <button type="button" aria-label="Increase quantity" onClick={() => onQuantity(line.key, line.quantity + 1)} className={stepButton}>
        <Icon src={plusIcon} mobileSrc={plusMobileIcon} />
      </button>
    </div>
  )
}

// One basket line: a compact card on mobile, a wide row with spec chips and actions from `lg`.
function BasketLine({ line, saved, onQuantity, onRemove, onToggleSaved }) {
  const detail = lineDetail(line)
  const amount = line.price * line.quantity
  const oldAmount = line.oldPrice > line.price ? line.oldPrice * line.quantity : null

  return (
    <li className="flex items-center gap-3 rounded-[12px] border border-line bg-white py-2 pr-3 pl-2 lg:gap-5 lg:py-[14px] lg:pr-6 lg:pl-[14px]">
      <Link to={line.to} aria-label={detail.name} className={`relative size-[92px] shrink-0 overflow-hidden rounded-[14px] bg-[#f5f5f5] lg:size-[132px] ${focusRing}`}>
        <img src={line.image} alt="" className="absolute inset-0 size-full object-cover mix-blend-multiply" />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1 lg:gap-2">
        <div className="flex items-start gap-2">
          <Link to={line.to} className="min-w-0 flex-1 text-[15px] leading-[1.35] font-semibold text-[#1f1d1a] hover:text-brand lg:flex-none lg:text-[20px] lg:leading-none lg:tracking-[-0.01em]">
            <span className="lg:hidden">{detail.shortName}</span>
            <span className="hidden lg:inline">{detail.name}</span>
          </Link>
          <button type="button" aria-label={`Remove ${detail.name} from basket`} onClick={() => onRemove(line.key)} className={`-m-1.5 shrink-0 rounded-[6px] p-1.5 lg:hidden ${focusRing}`}>
            <Icon src={trashMobileIcon} />
          </button>
        </div>

        {detail.shortAttributes.length > 0 && <p className="text-[12px] leading-[1.4] text-[#7a7772] lg:hidden">{detail.shortAttributes.join(' · ')}</p>}
        {detail.attributes.length > 0 && (
          <ul className="hidden flex-wrap gap-1.5 lg:flex">
            {detail.attributes.map((attribute) => (
              <li key={attribute} className="rounded-[10px] bg-white px-2.5 py-1 text-[12px] leading-[1.4] text-[#5b5853]">
                {attribute}
              </li>
            ))}
          </ul>
        )}
        <p className={`hidden text-[12px] leading-[1.4] lg:block ${detail.stock.low ? 'text-[#b54708]' : 'text-[#027a48]'}`}>{detail.stock.text}</p>

        <div className="hidden gap-4 lg:flex">
          <button type="button" aria-pressed={saved} onClick={() => onToggleSaved(line.key)} className={lineAction}>
            <Icon src={heartIcon} />
            {saved ? 'Saved for later' : 'Save for later'}
          </button>
          <button type="button" aria-label={`Remove ${detail.name} from basket`} onClick={() => onRemove(line.key)} className={lineAction}>
            <Icon src={trashIcon} />
            Remove
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 lg:hidden">
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 whitespace-nowrap">
            <span className="text-[16px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatPrice(amount)}</span>
            {oldAmount && <s className="text-[12px] leading-[1.4] text-[#7a7772]">{formatPrice(oldAmount)}</s>}
          </p>
          <Stepper line={line} name={detail.name} onQuantity={onQuantity} className="flex" />
        </div>
      </div>

      <Stepper line={line} name={detail.name} onQuantity={onQuantity} className="hidden lg:flex" />
      <p className="hidden w-[120px] shrink-0 flex-col items-end gap-0.5 whitespace-nowrap lg:flex">
        <span className="text-[20px] leading-none font-bold tracking-[-0.01em] text-[#1f1d1a]">{formatMoney(amount)}</span>
        {oldAmount && <s className="text-[12px] leading-[1.4] text-[#7a7772]">{formatMoney(oldAmount)}</s>}
      </p>
    </li>
  )
}

export default BasketLine
