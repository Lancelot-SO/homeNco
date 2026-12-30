import { useState } from 'react'
import Button from '../Button'
import Field from '../Field'
import Modal, { ModalActions } from '../Modal'
import SelectField from '../SelectField'
import TextAreaField from '../TextAreaField'
import { callDays, callTimes, supportChannels, supportSubjects } from '../../data/help'
import { emailError, phoneError } from '../../data/staff'
import { useAdmin } from '../../session/admin'

// Contact form behind the support buttons. `channel` is 'whatsapp', 'email' or 'call'.
// `onDone(message)` closes it and hands the page a confirmation line. Nothing leaves the browser yet.
function SupportModal({ channel, onClose, onDone }) {
  const { user } = useAdmin()
  const copy = supportChannels[channel]
  const byEmail = channel === 'email'
  const [contact, setContact] = useState(byEmail ? user.email : user.phone)
  const [subject, setSubject] = useState(supportSubjects[0])
  const [message, setMessage] = useState('')
  const [day, setDay] = useState(callDays[0])
  const [time, setTime] = useState(callTimes[0])
  const [errors, setErrors] = useState({})

  const send = (event) => {
    event.preventDefault()
    const next = {
      contact: byEmail ? emailError(contact) : phoneError(contact),
      message: message.trim().length >= 10 ? '' : 'Tell us a little more (at least 10 characters)',
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    onDone(channel === 'call' ? `Call booked for ${day} at ${time}. We will call you on WhatsApp.` : copy.done)
  }

  return (
    <Modal title={copy.title} subtitle={copy.subtitle} onClose={onClose} width="max-w-[520px]">
      <form onSubmit={send} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Field
            label={copy.contact}
            className="flex-1"
            name={byEmail ? 'email' : 'tel'}
            type={byEmail ? 'email' : 'tel'}
            autoComplete={byEmail ? 'email' : 'tel'}
            value={contact}
            onChange={(event) => {
              setContact(event.target.value)
              setErrors((current) => ({ ...current, contact: '' }))
            }}
            error={errors.contact}
          />
          <SelectField label="What is it about?" className="flex-1" value={subject} onChange={setSubject} options={supportSubjects} />
        </div>
        {channel === 'call' && (
          <div className="flex flex-col gap-4 sm:flex-row">
            <SelectField label="Day" className="flex-1" value={day} onChange={setDay} options={callDays} />
            <SelectField label="Time" className="flex-1" value={time} onChange={setTime} options={callTimes} />
          </div>
        )}
        <TextAreaField
          label={channel === 'call' ? 'What should we look at on the call?' : 'Message'}
          rows={4}
          value={message}
          onChange={(event) => {
            setMessage(event.target.value)
            setErrors((current) => ({ ...current, message: '' }))
          }}
          error={errors.message}
        />
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{channel === 'call' ? 'Book call' : 'Send message'}</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default SupportModal
