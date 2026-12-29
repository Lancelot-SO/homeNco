import { useId, useState } from 'react'
import { describePayment, previewNote } from '../data/settings'
import { textButton } from './overlayStyles'

// One saved method: a compact row with a "⋯" menu on mobile, a card with its actions listed on desktop.
// Removing asks for confirmation inside the card.
function SavedPaymentCard({ payment, holder, onSetDefault, onRemove }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [editNote, setEditNote] = useState(false)
  const actionsId = useId()
  const method = describePayment(payment, holder)
  const number = `···· ${payment.last4}`

  return (
    <li className={`rounded-[14px] bg-white p-4 lg:p-6 ${payment.isDefault ? 'border-[1.5px] border-[#111]' : 'border border-line'}`}>
      <div className="flex items-center gap-3 lg:flex-col lg:items-start lg:gap-[14px]">
        <div className="flex shrink-0 items-center gap-2.5">
          <span className={`rounded-[6px] px-2 py-[3px] text-[11px] leading-[1.5] font-bold whitespace-nowrap lg:px-2.5 lg:py-[5px] ${method.badgeClass}`}>{method.badge}</span>
          {payment.isDefault && <span className="hidden rounded-[10px] bg-[#f5f5f5] px-2.5 py-1 text-[12px] leading-[1.5] font-semibold text-[#111] lg:block">Default</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5] lg:gap-[14px]">
          <p className="truncate text-[15px] font-semibold text-[#111] lg:text-[18px]">
            <span className="lg:hidden">{method.shortName}</span>
            <span className="hidden lg:inline">{method.name}</span> {number}
          </p>
          <p className="truncate text-[12px] text-[#6b6b6b] lg:text-[14px]">
            {method.detail}
            {payment.isDefault && <span className="lg:hidden"> · Default</span>}
          </p>
        </div>
        <button
          type="button"
          aria-label={`Options for ${method.shortName} ending ${payment.last4}`}
          aria-expanded={menuOpen}
          aria-controls={actionsId}
          onClick={() => setMenuOpen((open) => !open)}
          className="shrink-0 rounded-[6px] px-1 text-[18px] leading-[1.5] font-bold text-[#6b6b6b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:hidden"
        >
          ⋯
        </button>
      </div>

      <div id={actionsId} className={`${menuOpen ? 'flex' : 'hidden'} mt-3 flex-col gap-2 border-t border-line pt-3 lg:mt-[14px] lg:flex lg:border-t-0 lg:pt-0`}>
        {confirming ? (
          <div role="group" aria-label="Confirm removal" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] leading-[1.5]">
            <p className="text-[#4a4a4a]">Remove this method?</p>
            <button type="button" onClick={() => onRemove(payment.id)} className={`${textButton} text-sale`}>
              Yes, remove
            </button>
            <button type="button" onClick={() => setConfirming(false)} className={`${textButton} text-[#111]`}>
              Keep
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            <button type="button" onClick={() => setEditNote(true)} className={`${textButton} text-[#111]`}>
              Edit
            </button>
            <button type="button" onClick={() => setConfirming(true)} className={`${textButton} text-[#6b6b6b]`}>
              Remove
            </button>
            {!payment.isDefault && (
              <button type="button" onClick={() => onSetDefault(payment.id)} className={`${textButton} text-[#111]`}>
                Set as default
              </button>
            )}
          </div>
        )}
        {editNote && !confirming && (
          <p role="status" className="text-[12px] leading-[1.5] text-[#6b6b6b] italic">
            Editing a saved method: {previewNote.toLowerCase()}
          </p>
        )}
      </div>
    </li>
  )
}

export default SavedPaymentCard
