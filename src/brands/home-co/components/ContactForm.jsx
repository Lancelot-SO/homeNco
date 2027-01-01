import { useRef, useState } from 'react'
import arrowRight from '../assets/icons/arrow-right-white-13.svg'
import ContactField from './ContactField'
import { useAccount } from '../account/account'
import { contactCopy, contactFields, contactTopics, emptyMessage, messageLimit, normaliseOrder, validateMessage } from '../data/contact'
import { sendContactMessage } from '../data/signups'
import Icon from '../../../shared/components/Icon'

// The message form. The message is saved for staff, then `onSent` gets what the "Message sent" state shows.
function ContactForm({ onSent }) {
  const { user } = useAccount()
  const [values, setValues] = useState(() => emptyMessage(user))
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)
  const formRef = useRef(null)
  const [failed, setFailed] = useState('')

  const set = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
    // An error clears as soon as its field is edited.
    if (errors[name]) setErrors(({ [name]: _cleared, ...rest }) => rest)
  }

  const check = (name) => {
    const message = validateMessage(values)[name]
    setErrors(({ [name]: _previous, ...rest }) => (message ? { ...rest, [name]: message } : rest))
  }

  const field = (name) => ({
    ...contactFields[name],
    name,
    value: values[name],
    error: errors[name],
    disabled: sending,
    onChange: (event) => set(name, event.target.value),
    onBlur: () => check(name),
  })

  const submit = async (event) => {
    event.preventDefault()
    if (sending) return
    const found = validateMessage(values)
    setErrors(found)
    if (Object.keys(found).length) {
      // The errors are not rendered yet, so find the first failing field by name.
      const first = ['name', 'email', 'phone', 'order', 'message'].find((name) => found[name])
      formRef.current?.elements[first]?.focus()
      return
    }
    setSending(true)
    setFailed('')
    const order = values.order.trim() ? normaliseOrder(values.order) : ''
    const result = await sendContactMessage({ ...values, order })
    if (result.error) {
      setSending(false)
      setFailed(result.error)
      return
    }
    onSent({ name: values.name, email: values.email.trim(), order, reference: result.reference })
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-1 flex-col gap-[14px]">
      <h2 className="text-[20px] leading-[1.5] font-semibold text-[#111] lg:text-[26px] lg:leading-none lg:tracking-[-0.015em] lg:text-[#1f1d1a]">{contactCopy.formTitle}</h2>
      <p className="hidden text-[13px] leading-[1.45] text-[#5b5853] lg:block">{contactCopy.intro}</p>

      <div className="grid gap-[14px] lg:grid-cols-2 lg:gap-x-2.5">
        <ContactField {...field('name')} />
        <ContactField {...field('email')} />
        <ContactField {...field('phone')} />
        <ContactField {...field('order')} />
      </div>

      <fieldset disabled={sending} className="flex min-w-0 flex-col gap-[14px]">
        <legend className="float-left w-full text-[12px] leading-[1.5] font-medium text-[#6b6b6b] lg:sr-only">{contactCopy.topicLabel}</legend>
        <div className="flex flex-wrap gap-2">
          {contactTopics.map((topic) => (
            <label key={topic} className="cursor-pointer">
              <input type="radio" name="topic" value={topic} checked={values.topic === topic} onChange={() => set('topic', topic)} className="peer sr-only" />
              <span className="block rounded-[10px] bg-[#f5f5f5] px-[14px] py-2 text-[13px] leading-[1.5] font-medium text-[#111] transition-colors peer-checked:bg-brand peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand lg:bg-white lg:leading-[1.45] lg:font-normal lg:text-[#1f1d1a] lg:hover:bg-[#f5f5f5] lg:peer-checked:bg-brand">
                {topic}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <ContactField {...field('message')} multiline maxLength={messageLimit} className="lg:flex-1" />

      {failed && (
        <p role="alert" className="text-[13px] leading-[1.5] font-medium text-[#b42318]">
          {failed}
        </p>
      )}
      <div className="flex flex-col gap-[14px] lg:flex-row-reverse lg:items-center lg:justify-between">
        <button
          type="submit"
          disabled={sending}
          className="flex w-full items-center justify-center gap-[14px] rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-progress disabled:opacity-70 lg:w-auto lg:py-2 lg:pr-2 lg:pl-[22px] lg:text-[14px] lg:leading-none"
        >
          <span aria-live="polite">{sending ? contactCopy.sending : contactCopy.submit}</span>
          <span className="hidden size-[34px] items-center justify-center lg:flex">
            <Icon src={arrowRight} />
          </span>
        </button>
        <p className="text-[13px] leading-[1.5] text-[#6b6b6b] lg:text-[12px] lg:leading-[1.4] lg:text-[#7a7772]">{contactCopy.replyNote}</p>
      </div>
    </form>
  )
}

export default ContactForm
