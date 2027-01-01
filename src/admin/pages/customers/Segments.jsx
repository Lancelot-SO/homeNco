import { useState } from 'react'
import chatIcon from '../../assets/customers/chat-16.svg'
import plusIcon from '../../assets/customers/plus-white-16.svg'
import Button from '../../components/Button'
import MessageModal from '../../components/customers/MessageModal'
import Field from '../../components/Field'
import Modal, { ModalActions } from '../../components/Modal'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import { card } from '../../components/styles'
import { customerId, segmentRules } from '../../data/customers'
import { useCustomers } from '../../data/customersStore'
import { copyMessage } from '../../data/whatsapp'

const people = (count) => `${count.toLocaleString('en-GB')} customer${count === 1 ? '' : 's'}`

function NewSegmentModal({ customers, segments, onClose, onCreate }) {
  const [name, setName] = useState('')
  const [ruleId, setRuleId] = useState(segmentRules[0].value)
  const [error, setError] = useState('')
  const rule = segmentRules.find((entry) => entry.value === ruleId)
  const count = customers.filter(rule.matches).length

  const submit = (event) => {
    event.preventDefault()
    const id = customerId(name)
    if (!id) return setError('Give the segment a name.')
    if (segments.some((segment) => segment.id === id || segment.name.trim().toLowerCase() === name.trim().toLowerCase())) return setError('There is already a segment with this name.')
    onCreate({ id, name: name.trim(), count, rule: rule.label, action: 'Send offer', matches: rule.matches }, rule.value)
  }

  return (
    <Modal title="New segment" subtitle="Pick who belongs in it. The group keeps itself up to date." onClose={onClose}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Field
          label="Segment name"
          autoComplete="off"
          placeholder="Accra regulars"
          value={name}
          error={error}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
        />
        <SelectField label="Who is in it" value={ruleId} onChange={setRuleId} options={segmentRules} />
        <p role="status" className="rounded-[12px] bg-[#f5f5f5] p-[14px] text-[12px] font-medium text-[#4a4a4a]">
          {people(count)} on your list match right now.
        </p>
        <ModalActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create segment</Button>
        </ModalActions>
      </form>
    </Modal>
  )
}

function Segments() {
  const { customers, segments, addSegment } = useCustomers()
  const [creating, setCreating] = useState(false)
  const [messaging, setMessaging] = useState(null)
  const [notice, setNotice] = useState('')

  return (
    <>
      <PageHeader
        title="Segments"
        actions={
          <Button icon={plusIcon} onClick={() => setCreating(true)}>
            New segment
          </Button>
        }
      >
        Groups that update themselves. Use them for WhatsApp offers and discounts.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <ul className="flex flex-wrap gap-4">
        {segments.map((segment) => (
          <li key={segment.id} className={`${card} flex w-full flex-col gap-2.5 p-5 sm:w-[362px]`}>
            <div className="flex items-center justify-between gap-3 font-semibold text-[#111]">
              <h2 className="min-w-0 truncate text-[15px]">{segment.name}</h2>
              <span className="text-[22px]">{segment.count.toLocaleString('en-GB')}</span>
            </div>
            <p className="text-[13px] text-[#6b6b6b]">{segment.rule}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" icon={chatIcon} disabled={segment.count === 0} onClick={() => setMessaging(segment)} aria-label={`${segment.action}: ${segment.name}`}>
                {segment.action}
              </Button>
              <Button variant="secondary" to={`/admin/customers?segment=${segment.id}`} aria-label={`View ${segment.name}`}>
                View
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {creating && (
        <NewSegmentModal
          customers={customers}
          segments={segments}
          onClose={() => setCreating(false)}
          onCreate={(segment, ruleId) => {
            addSegment(segment, ruleId)
            setCreating(false)
            setNotice(`${segment.name} created with ${people(segment.count)}.`)
          }}
        />
      )}
      {messaging && (
        <MessageModal
          to={`To ${people(messaging.count)} in ${messaging.name}`}
          firstName="there"
          bulk
          onClose={() => setMessaging(null)}
          onSend={async ({ text }) => {
            setNotice((await copyMessage(text)) ? `Message copied. Paste it into WhatsApp for the ${people(messaging.count)} in ${messaging.name}.` : 'The message couldn’t be copied. Select it and copy it by hand.')
            setMessaging(null)
          }}
        />
      )}
    </>
  )
}

export default Segments
