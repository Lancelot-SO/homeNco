import { useState } from 'react'
import chatIcon from '../../assets/settings/chat-ink-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import Modal, { ModalActions, ModalRow } from '../../components/Modal'
import SelectField from '../../components/SelectField'
import StatusPill from '../../components/StatusPill'
import TextAreaField from '../../components/TextAreaField'
import { textLink } from '../../components/styles'
import SettingsCard from '../../components/settings/SettingsCard'
import SettingsPage from '../../components/settings/SettingsPage'
import ToggleRow from '../../components/settings/ToggleRow'
import { settingsTable } from '../../components/settings/table'
import { chatOptions, seedTemplates, templateUses, whatsapp } from '../../data/settings'
import { useSetting } from '../../data/settingsStore'
import { phoneError } from '../../data/staff'

const { headCell, cell } = settingsTable

// Asks for the new WhatsApp Business number and the name customers see.
function NumberModal({ account, onSave, onClose }) {
  const [form, setForm] = useState({ number: account.number, displayName: account.displayName })
  const [errors, setErrors] = useState({})
  const submit = (event) => {
    event.preventDefault()
    const found = { number: phoneError(form.number), displayName: form.displayName.trim() ? '' : 'Enter a display name' }
    setErrors(found)
    if (!Object.values(found).some(Boolean)) onSave({ number: form.number.trim(), displayName: form.displayName.trim() })
  }
  return (
    <Modal title="Change number" subtitle="Order updates and chat move to the new number once WhatsApp has verified it." onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          <Field label="WhatsApp Business number" name="tel" type="tel" autoComplete="tel" value={form.number} onChange={(event) => setForm({ ...form, number: event.target.value })} error={errors.number} />
          <Field label="Display name" name="display-name" autoComplete="organization" value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} error={errors.displayName} />
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save number</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

// A new message template; WhatsApp reviews it before it can be sent.
function TemplateModal({ taken, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', usedFor: templateUses[0], message: '' })
  const [errors, setErrors] = useState({})
  const set = (field) => (value) => {
    setForm({ ...form, [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: '' })
  }
  const submit = (event) => {
    event.preventDefault()
    const name = form.name.trim()
    const found = {
      name: !name ? 'Enter a template name' : !/^[a-z0-9_]+$/.test(name) ? 'Use lowercase letters, numbers and underscores' : taken.includes(name) ? 'A template already has this name' : '',
      message: form.message.trim() ? '' : 'Write the message',
    }
    setErrors(found)
    if (!Object.values(found).some(Boolean)) onSave({ name, usedFor: form.usedFor, status: 'review' })
  }
  return (
    <Modal title="New template" subtitle="WhatsApp reviews every template, usually within a day." onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="flex flex-col gap-4">
          <Field label="Template name" name="template-name" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="new_year_offer" value={form.name} onChange={(event) => set('name')(event.target.value)} error={errors.name} />
          <SelectField label="Used for" value={form.usedFor} onChange={set('usedFor')} options={templateUses} />
          <TextAreaField label="Message" name="template-message" rows={4} value={form.message} onChange={(event) => set('message')(event.target.value)} error={errors.message} />
        </div>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send for review</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function WhatsAppSettings() {
  const [stored, saveStored] = useSetting('whatsapp')
  const [account, setAccount] = useState({ ...whatsapp, ...(stored.number ? { number: stored.number, displayName: stored.displayName } : {}) })
  const [templates, setTemplates] = useState(stored.templates ?? seedTemplates)
  const [chat, setChat] = useState(() => ({ ...Object.fromEntries(chatOptions.map((option) => [option.id, option.on])), ...stored.chat }))
  // Saves `patch` and confirms with `message` once it is stored.
  const store = async (patch, message) => {
    setNotice('')
    if (!(await saveStored(patch)).error) setNotice(message)
  }
  // 'number' or 'template'.
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState('')

  return (
    <>
      <SettingsPage title="WhatsApp" description="Your WhatsApp Business number for chat, order updates and offers." onSave={() => store({ chat }, 'WhatsApp settings saved.')} saved={notice}>
        <SettingsCard title="WhatsApp Business" description={account.status}>
          <div className="flex flex-col gap-4">
            <ModalRow label="Number">{account.number}</ModalRow>
            <ModalRow label="Display name">{account.displayName}</ModalRow>
            <ModalRow label="Messages this month">
              {account.sent.toLocaleString('en-GB')} of {account.allowance.toLocaleString('en-GB')}
            </ModalRow>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" onClick={() => setDialog('number')}>
              Change number
            </Button>
            <Button
              variant="secondary"
              icon={chatIcon}
              onClick={() => setNotice('WhatsApp isn’t connected yet, so no test message was sent.')}
            >
              Test message
            </Button>
          </div>
        </SettingsCard>
        <SettingsCard
          title="Message templates"
          action={
            <button type="button" onClick={() => setDialog('template')} className={`${textLink} text-[13px]`}>
              + New template
            </button>
          }
        >
          <div className={settingsTable.frame}>
            <div className={settingsTable.scroll}>
              <table className={`${settingsTable.table} min-w-[520px]`}>
                <colgroup>
                  <col />
                  <col className="w-[236px]" />
                  <col className="w-[140px]" />
                </colgroup>
                <thead>
                  <tr className={settingsTable.headRow}>
                    <th scope="col" className={`${headCell} pl-5`}>
                      Template
                    </th>
                    <th scope="col" className={headCell}>
                      Used for
                    </th>
                    <th scope="col" className={`${headCell} pr-5`}>
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {templates.map((template) => (
                    <tr key={template.name} className={settingsTable.row}>
                      <th scope="row" className={`${cell} truncate pl-5 text-left font-semibold`}>
                        {template.name}
                      </th>
                      <td className={`${cell} truncate`}>{template.usedFor}</td>
                      <td className={`${cell} pr-5`}>{template.status === 'approved' ? <StatusPill tone="success">Approved</StatusPill> : <StatusPill tone="warning">In review</StatusPill>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SettingsCard>
        <SettingsCard title="Chat">
          <div className="flex flex-col">
            {chatOptions.map((option) => (
              <ToggleRow
                key={option.id}
                title={option.name}
                description={option.detail}
                checked={chat[option.id]}
                onChange={(on) => {
                  setChat({ ...chat, [option.id]: on })
                  setNotice('')
                }}
              />
            ))}
          </div>
        </SettingsCard>
      </SettingsPage>
      {dialog === 'number' && (
        <NumberModal
          account={account}
          onClose={() => setDialog(null)}
          onSave={(next) => {
            setAccount({ ...account, ...next })
            store(next, `Number changed to ${next.number}.`)
            setDialog(null)
          }}
        />
      )}
      {dialog === 'template' && (
        <TemplateModal
          taken={templates.map((template) => template.name)}
          onClose={() => setDialog(null)}
          onSave={(template) => {
            setTemplates([...templates, template])
            store({ templates: [...templates, template] }, `${template.name} saved. It goes to WhatsApp for review once WhatsApp is connected.`)
            setDialog(null)
          }}
        />
      )}
    </>
  )
}

export default WhatsAppSettings
