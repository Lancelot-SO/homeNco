import { useCallback, useEffect, useState } from 'react'
import Button from '../../components/Button'
import PageHeader from '../../components/PageHeader'
import Breadcrumb from '../../components/products/Breadcrumb'
import PillTabs from '../../components/products/PillTabs'
import { card } from '../../components/styles'
import { downloadCsv } from '../../data/csv'
import { loadMessages, setMessageDone } from '../../data/messages'
import { openWhatsApp } from '../../data/whatsapp'
import { useAdmin } from '../../session/admin'

const empty = { open: 'No messages are waiting for a reply.', done: 'No messages have been marked as done yet.', signups: 'Nobody has joined a list yet.' }

// What shoppers sent from the Contact page, and the people who joined the newsletter and the other lists.
function Messages() {
  const { storeId, store } = useAdmin()
  const [data, setData] = useState(null)
  const [tab, setTab] = useState('open')
  const [notice, setNotice] = useState('')

  const show = useCallback((loaded) => setData(loaded), [])
  useEffect(() => {
    loadMessages(storeId).then(show)
  }, [storeId, show])

  const messages = data?.messages ?? []
  const signups = data?.signups ?? []
  const open = messages.filter((message) => !message.done)
  const done = messages.filter((message) => message.done)
  const listed = tab === 'open' ? open : done

  const mark = async (message, value) => {
    if (!(await setMessageDone(message.id, value))) return setNotice('That couldn’t be saved. Try again.')
    setData((current) => ({ ...current, messages: current.messages.map((entry) => (entry.id === message.id ? { ...entry, done: value } : entry)) }))
    return setNotice(value ? `${message.reference} marked as done.` : `${message.reference} opened again.`)
  }
  const reply = (message) => {
    const text = `Hi ${message.name.split(' ')[0]}, this is ${store.name} replying to your message (${message.reference}). `
    if (!openWhatsApp(message.phone, text)) setNotice(`${message.name} left no phone number. Reply by email instead.`)
  }

  return (
    <>
      <Breadcrumb to="/admin/customers" parent="Customers">
        Messages
      </Breadcrumb>
      <PageHeader
        title="Messages"
        actions={
          tab === 'signups' &&
          signups.length > 0 && (
            <Button variant="outline" onClick={() => downloadCsv('sign-ups.csv', [['Contact', 'List', 'Product', 'Joined'], ...signups.map((entry) => [entry.contact, entry.list, entry.detail, entry.when])])}>
              Export
            </Button>
          )
        }
      >
        Messages from the Contact page, and the people who joined your lists.
      </PageHeader>
      <PillTabs
        label="Messages"
        active={tab}
        onChange={setTab}
        tabs={[
          { id: 'open', label: 'To reply', count: open.length },
          { id: 'done', label: 'Done', count: done.length },
          { id: 'signups', label: 'Sign-ups', count: signups.length },
        ]}
      />
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      {!data ? (
        <p className="text-[13px] text-[#6b6b6b]">Loading…</p>
      ) : tab === 'signups' ? (
        signups.length === 0 ? (
          <p className={`${card} p-6 text-[13px] text-[#6b6b6b]`}>{empty.signups}</p>
        ) : (
          <ul className={`${card} flex flex-col divide-y divide-line`}>
            {signups.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 text-[13px]">
                <span className="min-w-0 font-semibold break-all text-[#111]">{entry.contact}</span>
                <span className="text-[#6b6b6b]">
                  {entry.list}
                  {entry.detail ? ` · ${entry.detail}` : ''} · {entry.when}
                </span>
              </li>
            ))}
          </ul>
        )
      ) : listed.length === 0 ? (
        <p className={`${card} p-6 text-[13px] text-[#6b6b6b]`}>{empty[tab]}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {listed.map((message) => (
            <li key={message.id} className={`${card} flex flex-col gap-3 p-5`}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 className="text-[15px] font-semibold text-[#111]">
                  {message.name} <span className="font-normal text-[#6b6b6b]">· {message.topic || 'Message'}</span>
                </h2>
                <p className="text-[12px] text-[#6b6b6b]">
                  {message.reference} · {message.when}
                </p>
              </div>
              <p className="text-[14px] break-words whitespace-pre-line text-[#111]">{message.text}</p>
              <p className="text-[13px] break-all text-[#6b6b6b]">
                {[message.email, message.phone, message.order && `Order ${message.order}`].filter(Boolean).join(' · ')}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" href={`mailto:${message.email}?subject=${encodeURIComponent(`Your message to ${store.name} (${message.reference})`)}`}>
                  Reply by email
                </Button>
                {message.phone && (
                  <Button variant="secondary" onClick={() => reply(message)}>
                    Reply on WhatsApp
                  </Button>
                )}
                {message.order && (
                  <Button variant="secondary" to={`/admin/orders/${message.order}`}>
                    View order
                  </Button>
                )}
                <Button variant="outline" onClick={() => mark(message, !message.done)}>
                  {message.done ? 'Open again' : 'Mark as done'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default Messages
