import { useState } from 'react'
import closeIcon from '../../assets/delivery/close-12.svg'
import { zoneMethodCopy } from '../../data/delivery'
import Button from '../Button'
import Checkbox from '../Checkbox'
import Modal, { ModalActions } from '../Modal'
import Toggle from '../Toggle'
import { focusRing } from '../styles'

const chip = 'flex items-center gap-1.5 rounded-[10px] border border-line px-2.5 py-1.5 text-[12px] font-medium text-[#111]'
const headCell = 'py-3 text-left text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'

// Edits one delivery zone: its areas, each method's price and whether it is offered, and showroom pickup.
// `freeOver` and `cutoff` come from the Delivery page and are shown, not edited, here.
function ZoneModal({ zone, freeOver, cutoff, onSave, onClose }) {
  const [areas, setAreas] = useState(zone.areas)
  // Prices stay text while typing so an empty box is possible; they are checked on save.
  const [methods, setMethods] = useState(zone.methods.map((method) => ({ ...method, price: String(method.price) })))
  const [pickup, setPickup] = useState(zone.pickup)
  const [adding, setAdding] = useState(false)
  const [area, setArea] = useState('')
  const [error, setError] = useState('')

  const editMethod = (id, patch) => {
    setMethods((current) => current.map((method) => (method.id === id ? { ...method, ...patch } : method)))
    setError('')
  }

  const addArea = () => {
    const name = area.trim()
    if (!name) return setAdding(false)
    if (areas.some((entry) => entry.toLowerCase() === name.toLowerCase())) return setError(`${name} is already in this zone.`)
    setAreas([...areas, name])
    setArea('')
    setAdding(false)
    return setError('')
  }

  const save = (event) => {
    event.preventDefault()
    if (areas.length === 0) return setError('Add at least one area to this zone.')
    const unpriced = methods.find((method) => !/^\d+(\.\d{1,2})?$/.test(method.price.trim()))
    if (unpriced) return setError(`Enter a price in GHS for ${unpriced.label}.`)
    return onSave({ ...zone, areas, pickup, methods: methods.map((method) => ({ ...method, price: Number(method.price) })) })
  }

  return (
    <Modal title={`Edit zone · ${zone.name}`} subtitle="Areas, prices and delivery times for this zone." onClose={onClose} width="max-w-[560px]">
      <form onSubmit={save} noValidate className="flex flex-col gap-5">
        <ul aria-label="Areas in this zone" className="flex flex-wrap gap-2">
          {areas.map((entry) => (
            <li key={entry} className={chip}>
              {entry}
              <button type="button" aria-label={`Remove ${entry}`} onClick={() => setAreas(areas.filter((name) => name !== entry))} className={`rounded-[4px] ${focusRing}`}>
                <img src={closeIcon} alt="" />
              </button>
            </li>
          ))}
          <li>
            {adding ? (
              <input
                autoFocus
                aria-label="New area"
                value={area}
                onChange={(event) => setArea(event.target.value)}
                onBlur={addArea}
                onKeyDown={(event) => {
                  // Enter adds the area instead of saving the whole zone; Escape only leaves the box.
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    addArea()
                  }
                  if (event.key === 'Escape') {
                    event.stopPropagation()
                    setArea('')
                    setAdding(false)
                  }
                }}
                placeholder="Area name"
                className="w-[120px] rounded-[10px] border border-brand px-2.5 py-1.5 text-[12px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b]"
              />
            ) : (
              <button type="button" onClick={() => setAdding(true)} className={`${chip} hover:bg-[#f6f5f3] ${focusRing}`}>
                + Add area
              </button>
            )}
          </li>
        </ul>
        <div className="relative overflow-x-auto rounded-[12px] border border-line">
          <table className="w-full min-w-[460px] table-fixed border-collapse">
            <colgroup>
              <col />
              <col className="w-[100px]" />
              <col className="w-[96px]" />
              <col className="w-[122px]" />
              <col className="w-[64px]" />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f5f5]">
                <th scope="col" className={`${headCell} pr-4 pl-5`}>Method</th>
                <th scope="col" className={`${headCell} pr-4`}>PRICE (GHS)</th>
                <th scope="col" className={`${headCell} pr-4`}>Free over</th>
                <th scope="col" className={`${headCell} pr-4`}>Time</th>
                <th scope="col" className={`${headCell} pr-5`}>ON</th>
              </tr>
            </thead>
            <tbody>
              {methods.map((method) => {
                const copy = zoneMethodCopy[method.id]
                return (
                  <tr key={method.id} className="border-t border-line">
                    <th scope="row" className="py-[14px] pr-4 pl-5 text-left text-[14px] font-semibold whitespace-nowrap text-[#111]">
                      {method.label}
                    </th>
                    <td className="py-[14px] pr-4">
                      <input
                        aria-label={`${method.label} price in GHS`}
                        inputMode="decimal"
                        value={method.price}
                        onChange={(event) => editMethod(method.id, { price: event.target.value })}
                        className="w-full rounded-[10px] border border-line bg-white px-2.5 py-[7px] text-[14px] text-[#111] outline-none focus:border-brand"
                      />
                    </td>
                    <td className="py-[14px] pr-4 text-[14px] whitespace-nowrap text-[#111]">{copy.freeOver ? `GHS ${freeOver.toLocaleString('en-GB')}` : '—'}</td>
                    <td className="py-[14px] pr-4 text-[14px] whitespace-nowrap text-[#111]">{copy.time(cutoff)}</td>
                    <td className="py-[14px] pr-5">
                      <Toggle checked={method.on} onChange={(on) => editMethod(method.id, { on })} aria-label={`Offer ${method.label} in ${zone.name}`} className="align-middle" />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <Checkbox size="sm" checked={pickup} onChange={setPickup} className="self-start">
          Offer pickup at the Spintex showroom (free)
        </Checkbox>
        {error && (
          <p role="alert" className="-my-1 text-[12px] font-medium text-[#b42318]">
            {error}
          </p>
        )}
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save zone</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default ZoneModal
