import { useState } from 'react'
import chatIcon from '../../assets/delivery/chat-16.svg'
import phoneIcon from '../../assets/delivery/phone-16.svg'
import { courierDesk, internationalPhone, isGpsAddress, rescheduleDays, rescheduleWindows } from '../../data/delivery'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions, ModalRow } from '../Modal'
import SelectField from '../SelectField'

function Summary({ delivery }) {
  return (
    <div className="flex flex-col rounded-[12px] bg-[#f6f5f3] px-4 py-3">
      <ModalRow label="Customer">
        {delivery.customer} · {delivery.area}
      </ModalRow>
      <ModalRow label="What happened">{delivery.reason}</ModalRow>
      <ModalRow label="Attempts">{delivery.attempts}</ModalRow>
    </div>
  )
}

function Actions({ onClose, children }) {
  return (
    <ModalActions>
      <Button variant="secondary" onClick={onClose}>
        Cancel
      </Button>
      {children}
    </ModalActions>
  )
}

// The next step for one failed delivery, chosen by `delivery.fix`. `onDone(outcome)` gets the short
// line the row shows afterwards.
function FailedFixModal({ delivery, onDone, onClose }) {
  const [day, setDay] = useState(rescheduleDays[0])
  const [slot, setSlot] = useState(rescheduleWindows[0])
  const [area, setArea] = useState(delivery.area)
  const [gps, setGps] = useState('')
  const [errors, setErrors] = useState({})

  if (delivery.fix === 'reschedule')
    return (
      <Modal title={`Reschedule ${delivery.id}`} subtitle="The customer gets the new time on WhatsApp." onClose={onClose}>
        <Summary delivery={delivery} />
        <div className="flex flex-col gap-4 sm:flex-row">
          <SelectField label="Day" className="flex-1" value={day} onChange={setDay} options={rescheduleDays} />
          <SelectField label="Time" className="flex-1" value={slot} onChange={setSlot} options={rescheduleWindows} />
        </div>
        <Actions onClose={onClose}>
          <Button onClick={() => onDone(`Rescheduled · ${day}`)}>Reschedule</Button>
        </Actions>
      </Modal>
    )

  if (delivery.fix === 'address') {
    const save = (event) => {
      event.preventDefault()
      const next = { area: area.trim() ? '' : 'Enter the area or landmark', gps: isGpsAddress(gps) ? '' : 'Enter a Ghana Post GPS address such as GA-492-7413' }
      setErrors(next)
      if (!next.area && !next.gps) onDone(`Address updated · ${gps.trim().toUpperCase()}`)
    }
    return (
      <Modal title={`Update address · ${delivery.id}`} subtitle="The order goes back on the next run to this address." onClose={onClose}>
        <form onSubmit={save} noValidate className="flex flex-col gap-5">
          <Summary delivery={delivery} />
          <div className="flex flex-col gap-4">
            <Field label="Area or landmark" name="delivery-area" autoComplete="off" value={area} onChange={(event) => setArea(event.target.value)} error={errors.area} />
            <Field label="Ghana Post GPS" name="delivery-gps" autoComplete="off" autoCapitalize="characters" spellCheck={false} value={gps} onChange={(event) => setGps(event.target.value)} error={errors.gps} placeholder="GA-000-0000" />
          </div>
          <Actions onClose={onClose}>
            <Button type="submit">Save address</Button>
          </Actions>
        </form>
      </Modal>
    )
  }

  if (delivery.fix === 'courier')
    return (
      <Modal title={`Contact ${delivery.rider}`} subtitle={`${delivery.id} · ${delivery.detail}`} onClose={onClose}>
        <Summary delivery={delivery} />
        <div className="flex flex-wrap items-center gap-2">
          <p className="min-w-0 flex-1 basis-[160px] text-[13px] text-[#4a4a4a]">
            {courierDesk.name} · {courierDesk.phone}
          </p>
          <Button variant="secondary" icon={phoneIcon} href={`tel:+${internationalPhone(courierDesk.phone)}`}>
            Call
          </Button>
          <Button variant="secondary" icon={chatIcon} href={`https://wa.me/${internationalPhone(courierDesk.phone)}`} target="_blank" rel="noreferrer">
            WhatsApp
          </Button>
        </div>
        <Actions onClose={onClose}>
          <Button onClick={() => onDone('Courier contacted · today')}>Mark as contacted</Button>
        </Actions>
      </Modal>
    )

  return (
    <Modal title={`Start a return for ${delivery.id}?`} subtitle={`${delivery.customer} refused the delivery. The rider brings the item back to the hub and the order moves to Returns.`} onClose={onClose}>
      <Summary delivery={delivery} />
      <Actions onClose={onClose}>
        <Button variant="danger" onClick={() => onDone('Return started')}>
          Start return
        </Button>
      </Actions>
    </Modal>
  )
}

export default FailedFixModal
