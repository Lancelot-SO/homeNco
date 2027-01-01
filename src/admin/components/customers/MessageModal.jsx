import { useId, useState } from 'react'
import chatIcon from '../../assets/customers/chat-white-thin-16.svg'
import { messageLimit, messageTemplates } from '../../data/customers'
import { useAdmin } from '../../session/admin'
import Button from '../Button'
import Chip from '../Chip'
import Modal, { ModalActions } from '../Modal'

// WhatsApp message composer. `to` is the line under the title ("To Abena Boateng · 020 441 7720");
// `firstName` and `city` fill the templates in; `onSend({ text })` runs once there is something to send. `bulk` is for a message to several people.
function MessageModal({ to, firstName, city, bulk = false, onClose, onSend }) {
  const { store } = useAdmin()
  const messageId = useId()
  const fill = (template) => template.text({ firstName, city })
  const [templateId, setTemplateId] = useState('back-in-stock')
  const [text, setText] = useState(() => fill(messageTemplates.find((template) => template.id === 'back-in-stock')))
  const [error, setError] = useState('')

  const choose = (template) => {
    setTemplateId(template.id)
    setText(fill(template))
    setError('')
  }
  const submit = (event) => {
    event.preventDefault()
    if (!text.trim()) return setError('Write a message before sending.')
    onSend({ text: text.trim() })
  }

  return (
    <Modal title="Message on WhatsApp" subtitle={to} width="max-w-[560px]" onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <div role="group" aria-label="Message template" className="flex flex-wrap gap-2">
          {messageTemplates.map((template) => (
            <Chip key={template.id} selected={template.id === templateId} onClick={() => choose(template)}>
              {template.label}
            </Chip>
          ))}
        </div>
        <div className="flex flex-col gap-1.5">
          <div className={`flex flex-col gap-2 rounded-[12px] border bg-white p-[14px] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-line'}`}>
            <label htmlFor={messageId} className="sr-only">
              Message
            </label>
            <textarea
              id={messageId}
              rows={3}
              maxLength={messageLimit}
              value={text}
              aria-invalid={error ? true : undefined}
              placeholder="Write your message"
              onChange={(event) => {
                setText(event.target.value)
                setError('')
              }}
              className="w-full resize-none bg-transparent text-[14px] text-[#111] outline-none placeholder:text-[#6b6b6b]"
            />
            <p className="text-[12px] text-[#6b6b6b]">
              {text.length.toLocaleString('en-GB')} / {messageLimit.toLocaleString('en-GB')}
            </p>
          </div>
          {error && (
            <p role="alert" className="text-[12px] font-medium text-[#b42318]">
              {error}
            </p>
          )}
        </div>
        <p className="rounded-[12px] bg-[#f5f5f5] p-[14px] text-[12px] font-medium text-[#4a4a4a]">
          {bulk ? `${store.name} has no WhatsApp Business account connected, so a message to several people is copied for you to paste into WhatsApp.` : 'WhatsApp opens on this device with the message ready. Press send there.'}
        </p>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" icon={chatIcon}>
            {bulk ? 'Copy message' : 'Open WhatsApp'}
          </Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

export default MessageModal
