import { useState } from 'react'
import infoIcon from '../../assets/inventory/info-16.svg'
import minusIcon from '../../assets/inventory/minus-20.svg'
import plusIcon from '../../assets/inventory/plus-white-20.svg'
import BottomSheet from '../BottomSheet'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions, ModalRow } from '../Modal'
import SelectField from '../SelectField'
import { focusRing } from '../styles'
import { useIsDesktop } from '../useIsDesktop'
import { adjustModes } from '../../data/inventory'
import { available, variantName } from '../../data/products'

// Add to, take from or recount what is on hand for one item. `rows` are the store's stock rows (see stockRows);
// without `variantId` the dialog starts with a product picker ("Record new stock").
// `onSave(variantId, onHand, { reason, reference })` receives the new count.
// On phones it is a bottom sheet with a stepper for the quantity and no reference field.
const sheetLabels = { add: 'Add', remove: 'Remove', set: 'Set' }
const stepButton = `flex size-12 shrink-0 items-center justify-center rounded-[10px] disabled:opacity-40 ${focusRing}`

function AdjustStockModal({ rows, variantId, onSave, onClose }) {
  const desktop = useIsDesktop()
  const [chosen, setChosen] = useState(variantId ?? rows[0].id)
  const [modeId, setModeId] = useState('add')
  // The sheet's stepper needs a number to start from; the desktop field starts empty.
  const [quantity, setQuantity] = useState(desktop ? '' : '1')
  const [reason, setReason] = useState(adjustModes[0].reasons[0])
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')

  const { product, variant } = rows.find((row) => row.id === chosen)
  const mode = adjustModes.find((entry) => entry.id === modeId)
  const amount = /^\d+$/.test(quantity.trim()) ? Number(quantity) : null
  const onHand = amount === null ? variant.onHand : modeId === 'add' ? variant.onHand + amount : modeId === 'remove' ? variant.onHand - amount : amount
  const waiting = variant.waiting ?? 0
  const backInStock = available(variant) === 0 && onHand > variant.reserved && waiting > 0

  const changeMode = (id) => {
    setModeId(id)
    setReason(adjustModes.find((entry) => entry.id === id).reasons[0])
    setError('')
    if (!desktop) setQuantity(id === 'set' ? String(variant.onHand) : '1')
  }
  const type = (value) => {
    setQuantity(value)
    setError('')
  }
  const choose = (id) => {
    setChosen(id)
    setError('')
  }
  const submit = (event) => {
    event.preventDefault()
    if (amount === null || (amount === 0 && modeId !== 'set')) return setError('Enter a whole number above 0.')
    if (onHand < 0) return setError(`Only ${variant.onHand} on hand.`)
    if (onHand < variant.reserved) return setError(`${variant.reserved} are reserved for open orders, so at least that many must stay.`)
    if (onHand === variant.onHand) return setError(`There are already ${variant.onHand} on hand.`)
    return onSave(chosen, onHand, { reason, reference: reference.trim() })
  }

  const modeButtons = (labels, padding) => (
    <div role="group" aria-label="Kind of adjustment" className="flex gap-1 rounded-[12px] bg-[#f5f5f5] p-1">
      {adjustModes.map((entry) => (
        <button
          key={entry.id}
          type="button"
          aria-pressed={entry.id === modeId}
          onClick={() => changeMode(entry.id)}
          className={`min-w-0 flex-1 ${padding} text-[13px] ${focusRing} ${entry.id === modeId ? 'rounded-[10px] bg-white font-semibold text-[#111]' : 'rounded-[9px] font-medium text-[#4a4a4a] hover:text-[#111]'}`}
        >
          {labels?.[entry.id] ?? entry.label}
        </button>
      ))}
    </div>
  )

  if (!desktop) {
    const quantityLabel = modeId === 'set' ? 'New count' : 'Quantity'
    const errorId = 'adjust-stock-error'
    return (
      <BottomSheet title="Adjust stock" subtitle={`On hand: ${variant.onHand}`} onClose={onClose}>
        <form onSubmit={submit} className="flex flex-col gap-[14px]" noValidate>
          {!variantId && <SelectField label="Product" value={chosen} onChange={choose} options={rows.map((row) => ({ value: row.id, label: row.name }))} />}
          {modeButtons(sheetLabels, 'py-[9px]')}
          <div className="flex items-center justify-center gap-4">
            <button type="button" aria-label="One fewer" disabled={!amount} onClick={() => type(String(amount - 1))} className={`${stepButton} bg-[#f5f5f5]`}>
              <img src={minusIcon} alt="" />
            </button>
            <input
              inputMode="numeric"
              aria-label={quantityLabel}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              value={quantity}
              onChange={(event) => type(event.target.value.replace(/\D/g, '').slice(0, 5))}
              autoComplete="off"
              className={`min-w-0 rounded-[10px] bg-transparent text-center text-[40px] font-semibold text-[#111] ${focusRing}`}
              style={{ width: `${Math.max(2, quantity.length) + 0.6}ch` }}
            />
            <button type="button" aria-label="One more" onClick={() => type(String((amount ?? 0) + 1))} className={`${stepButton} bg-brand`}>
              <img src={plusIcon} alt="" />
            </button>
          </div>
          {error && (
            <p id={errorId} className="text-center text-[12px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
          <SelectField label="Reason" value={reason} onChange={setReason} options={mode.reasons} />
          <Button type="submit" size={null} className="w-full px-4 py-[13px] text-[14px]">
            Save · new total {Math.max(0, onHand)}
          </Button>
        </form>
      </BottomSheet>
    )
  }

  return (
    <Modal title="Adjust stock" subtitle={[product.name, variantName(variant), `SKU ${variant.sku}`].filter(Boolean).join(' · ')} onClose={onClose} width="max-w-[520px]">
      <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
        {!variantId && (
          <SelectField
            label="Product"
            value={chosen}
            onChange={choose}
            options={rows.map((row) => ({ value: row.id, label: row.name }))}
          />
        )}
        <ModalRow label="On hand">{variant.onHand}</ModalRow>
        <ModalRow label="Reserved for open orders">{variant.reserved}</ModalRow>
        <ModalRow label="Available to sell">{available(variant)}</ModalRow>
        {modeButtons(null, 'py-2')}
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Field
            label={modeId === 'set' ? 'New count' : 'Quantity'}
            inputMode="numeric"
            value={quantity}
            onChange={(event) => type(event.target.value)}
            error={error}
            placeholder="24"
            autoComplete="off"
          />
          <SelectField label="Reason" value={reason} onChange={setReason} options={mode.reasons} />
        </div>
        <Field label="Reference" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="PO-0912 · Tema warehouse" autoComplete="off" inputClassName="rounded-[12px]" />
        <div className="flex items-center gap-2.5 rounded-[12px] bg-[#f5f5f5] p-[14px]">
          <img src={infoIcon} alt="" className="shrink-0" />
          <p className="min-w-0 flex-1 text-[13px] text-[#4a4a4a]">
            New on hand: {Math.max(0, onHand)}.{backInStock && ` Customers on the “Notify me” list (${waiting}) get a WhatsApp when you save.`}
          </p>
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{amount === null ? 'Save' : `Save · ${mode.verb} ${amount}`}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default AdjustStockModal
