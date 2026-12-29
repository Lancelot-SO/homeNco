import { useState } from 'react'
import closeIcon from '../assets/icons/close-19.svg'
import { regionNote, regions } from '../data/overlays'
import Icon from '../../../shared/components/Icon'
import Dialog, { Grabber } from './Dialog'
import { primaryButton, secondaryButton } from './overlayStyles'

// The selection is a draft until Save; closing any other way keeps the current region.
function RegionCurrencyDialog({ region, onSave, onClose }) {
  const [selected, setSelected] = useState(region.code)

  const onSubmit = (event) => {
    event.preventDefault()
    onSave(selected)
  }

  return (
    <Dialog onClose={onClose} labelledBy="region-dialog-title" className="rounded-t-[24px] lg:w-[480px]">
      <form onSubmit={onSubmit} className="flex flex-col gap-[14px] px-5 pt-3 pb-7 lg:gap-4 lg:p-7">
        <Grabber />
        <div className="flex items-start justify-between">
          <h2 id="region-dialog-title" className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[22px]">
            Region &amp; currency
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="hidden rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:block"
          >
            <Icon src={closeIcon} />
          </button>
        </div>

        <fieldset className="flex flex-col gap-[14px] lg:gap-4">
          <legend className="sr-only lg:not-sr-only lg:mb-4 lg:text-[13px] lg:leading-[1.5] lg:font-semibold lg:text-[#6b6b6b]">
            Shopping from
          </legend>
          {regions.map((option) => (
            <label
              key={option.code}
              className="flex cursor-pointer items-center gap-3 rounded-[14px] border border-line bg-white p-[14px] hover:border-[#ccc] has-checked:border-[1.5px] has-checked:border-[#111] has-checked:p-[13.5px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand lg:gap-[14px] lg:has-checked:border lg:has-checked:p-[14px]"
            >
              <input
                type="radio"
                name="region"
                value={option.code}
                checked={selected === option.code}
                onChange={() => setSelected(option.code)}
                className="peer sr-only"
              />
              <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-[1.5px] border-[#ccc] bg-white peer-checked:border-[6px] peer-checked:border-[#111]" />
              <span className="flex min-w-0 flex-1 flex-col leading-[1.5]">
                <span className="text-[15px] font-semibold text-[#111]">{option.name}</span>
                <span className="text-[12px] text-[#6b6b6b]">
                  {option.currency} {option.symbol} · {option.note}
                </span>
              </span>
            </label>
          ))}
        </fieldset>

        <p className="text-[13px] leading-[1.5] text-[#4a4a4a] lg:rounded-[12px] lg:border lg:border-line lg:p-[14px]">
          <span className="lg:hidden">{regionNote.mobile}</span>
          <span className="hidden lg:inline">{regionNote.desktop}</span>
        </p>

        <div className="flex gap-2.5 lg:justify-end">
          <button type="button" onClick={onClose} className={`max-lg:hidden ${secondaryButton}`}>
            Cancel
          </button>
          <button type="submit" className={`w-full lg:w-auto ${primaryButton}`}>
            Save
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default RegionCurrencyDialog
