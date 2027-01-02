import { useId, useState } from 'react'
import checkIcon from '../assets/icons/basket-check-13.svg'
import checkMobileIcon from '../assets/icons/basket-m-check-white-12.svg'
import { promoBase } from '../data/basket'
import { pendingReferral } from '../account/referrals'
import { checkDiscount } from '../orders/orderApi'
import { useCart } from '../../../shared/context/cart'
import Icon from '../../../shared/components/Icon'

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// Discount code field with its "applied" and error messages. The applied code lives in the basket.
function BasketPromo() {
  const { promo, setPromo, subtotal, items } = useCart()
  const [busy, setBusy] = useState(false)
  // A friend's referral code from the link they opened is offered ready to apply.
  const [code, setCode] = useState(() => (promo ? '' : pendingReferral()))
  const [problem, setProblem] = useState(null)
  const inputId = useId()
  const errorId = useId()

  const apply = async (event) => {
    event.preventDefault()
    if (busy) return
    if (!code.trim()) {
      setProblem({ error: 'Enter a discount code.', shortError: 'Enter a discount code' })
      return
    }
    setBusy(true)
    try {
      const found = await checkDiscount(code, subtotal)
      if (found.category && promoBase(items, found) === 0) throw new Error(`${found.code} only applies to ${found.categoryName}`)
      setPromo(found)
      setCode('')
      setProblem(null)
    } catch (failure) {
      setPromo(null)
      setProblem({ error: failure.message, shortError: failure.message })
    }
    setBusy(false)
  }

  return (
    <div className="flex w-full flex-col items-start gap-2.5 lg:gap-[14px]">
      <form
        onSubmit={apply}
        noValidate
        className={`flex w-full items-center gap-2 rounded-[10px] bg-[#f6f5f3] py-1.5 pr-1.5 pl-4 ${problem ? 'border-[1.5px] border-sale' : 'border border-[#e7e5e1] focus-within:border-[#1f1d1a]'}`}
      >
        <label htmlFor={inputId} className="sr-only">
          Discount code
        </label>
        <input
          id={inputId}
          type="text"
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            setProblem(null)
          }}
          placeholder="Discount code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? errorId : undefined}
          className="min-w-0 flex-1 bg-transparent text-[13px] leading-[1.45] text-[#111] uppercase outline-none placeholder:text-[#5b5853] placeholder:normal-case"
        />
        <button type="submit" disabled={busy} className={`shrink-0 rounded-[10px] bg-white px-4 py-2 text-[14px] leading-[1.4] font-medium text-[#1f1d1a] transition-colors hover:bg-[#1f1d1a] hover:text-white ${focusRing}`}>
          Apply
        </button>
      </form>

      {problem && (
        <p id={errorId} role="alert" className="rounded-[10px] bg-[#fcf0ed] py-1.5 pr-3 pl-2.5 text-[12px] leading-[1.4] text-sale lg:px-3 lg:py-2">
          <span className="lg:hidden">{problem.shortError}</span>
          <span className="hidden lg:inline">{problem.error}</span>
        </p>
      )}

      {promo && !problem && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p role="status" className="flex items-center gap-1.5 rounded-[10px] bg-brand py-1.5 pr-3 pl-2.5 text-[12px] leading-[1.4] text-white lg:gap-2 lg:bg-[#fff9e6] lg:px-3 lg:py-2 lg:text-[#1f1d1a]">
            <Icon src={checkIcon} mobileSrc={checkMobileIcon} />
            {promo.label ?? `${promo.code} applied`}
          </p>
          <button type="button" onClick={() => setPromo(null)} aria-label={`Remove discount code ${promo.code}`} className={`rounded-[4px] text-[12px] leading-[1.4] text-[#5b5853] underline hover:text-[#1f1d1a] ${focusRing}`}>
            Remove
          </button>
        </div>
      )}
    </div>
  )
}

export default BasketPromo
