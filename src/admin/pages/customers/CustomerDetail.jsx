import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import MessageModal from '../../components/customers/MessageModal'
import StatusPill from '../../components/StatusPill'
import { focusRing, textLink } from '../../components/styles'
import TextAreaField from '../../components/TextAreaField'
import { cityOf, firstNameOf, formatSpent, hasWhatsApp } from '../../data/customers'
import { useCustomers } from '../../data/customersStore'
import { formatMoney } from '../../data/payments'
import { openWhatsApp } from '../../data/whatsapp'

// This screen's cards are a little tighter than the list pages' (14px corners).
const panel = 'rounded-[14px] border border-line bg-white'

function CustomerDetail() {
  const { customerId } = useParams()
  const { customers, addNote } = useCustomers()
  // Most links use the name slug; the search links by the database id.
  const customer = customers.find((entry) => entry.id === customerId || entry.uuid === customerId)
  const [messaging, setMessaging] = useState(false)
  const [note, setNote] = useState(null)
  const [noteError, setNoteError] = useState('')
  const [notice, setNotice] = useState('')

  if (!customer)
    return (
      <div className="flex flex-col items-start gap-3">
        <h1 className="text-[28px] font-semibold text-[#1f1d1a]">Customer not found</h1>
        <p className="text-[14px] text-[#5b5853]">There is no customer at this address. They may have been added in another session.</p>
        <Button variant="outline" to="/admin/customers">
          Back to customers
        </Button>
      </div>
    )

  const average = customer.orders ? Math.round(customer.spent / customer.orders) : 0
  const stats = [
    { label: 'Total spent', value: formatSpent(customer) },
    { label: 'Orders', value: customer.orders },
    { label: 'Average order', value: formatSpent({ ...customer, spent: average }) },
    { label: 'Last order', value: customer.lastOrder },
  ]
  const saveNote = (event) => {
    event.preventDefault()
    if (!note.trim()) return setNoteError('Write the note before saving.')
    addNote(customer.id, note.trim())
    setNote(null)
  }

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
        <Link to="/admin/customers" className={`rounded-[4px] hover:text-[#111] hover:underline ${focusRing}`}>
          Customers
        </Link>{' '}
        / <span aria-current="page">{customer.name}</span>
      </nav>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar initials={customer.initials} size="lg" className="font-semibold" />
        <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-1">
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.015em] text-[#111]">{customer.name}</h1>
          <p className="text-[14px] leading-[1.5] text-[#6b6b6b]">
            Customer since {customer.since} · {customer.location} · WhatsApp updates {hasWhatsApp(customer) ? 'on' : 'off'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setMessaging(true)}>
            Message on WhatsApp
          </Button>
          <Button to="/admin/orders/new">Create order</Button>
        </div>
      </div>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={`${panel} flex flex-col gap-1 p-5`}>
            <dt className="text-[13px] leading-[1.5] font-medium text-[#6b6b6b]">{stat.label}</dt>
            <dd className="text-[24px] leading-[1.15] font-semibold text-[#111]">{stat.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-4 leading-[1.5] lg:flex-row lg:items-start">
        <section className={`${panel} min-w-0 flex-1 overflow-hidden`}>
          <h2 className="px-5 py-4 text-[16px] font-semibold text-[#111]">Order history</h2>
          {customer.history.length === 0 && <p className="border-t border-line px-5 py-[14px] text-[14px] text-[#4a4a4a]">No orders yet.</p>}
          <ul>
            {customer.history.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line px-5 py-[14px]">
                <Link to={`/admin/orders/${order.id}`} className={`rounded-[4px] text-[14px] font-semibold whitespace-nowrap text-[#111] hover:underline ${focusRing}`}>
                  {order.id}
                </Link>
                <span className="text-[13px] whitespace-nowrap text-[#6b6b6b]">{order.date}</span>
                <span className="min-w-0 flex-1 basis-[160px] text-[14px] text-[#4a4a4a]">{order.items}</span>
                <span className="text-[14px] font-medium whitespace-nowrap text-[#111]">{typeof order.total === 'number' ? formatMoney(order.total) : order.total}</span>
                <StatusPill tone={order.status.tone}>{order.status.label}</StatusPill>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex shrink-0 flex-col gap-4 lg:w-[360px]">
          <section className={`${panel} flex flex-col gap-1.5 p-5`}>
            <h2 className="text-[13px] font-medium text-[#6b6b6b]">Contact</h2>
            {customer.email && (
              <a href={`mailto:${customer.email}`} className={`self-start rounded-[4px] text-[14px] break-all text-[#111] hover:underline ${focusRing}`}>
                {customer.email}
              </a>
            )}
            <p className="text-[14px] text-[#111]">
              {customer.phone}
              {hasWhatsApp(customer) && ' · WhatsApp'}
            </p>
          </section>
          <section className={`${panel} flex flex-col gap-1.5 p-5`}>
            <h2 className="text-[13px] font-medium text-[#6b6b6b]">Default address</h2>
            <p className="text-[14px] text-[#111]">{[customer.address, customer.gps].filter(Boolean).join(' · ') || 'No address saved yet.'}</p>
          </section>
          <section className="flex flex-col gap-2 rounded-[14px] bg-[#f5f5f5] p-5">
            <h2 className="text-[13px] font-medium text-[#6b6b6b]">Internal notes</h2>
            {customer.notes.length === 0 && <p className="text-[14px] text-[#4a4a4a]">No notes yet.</p>}
            {customer.notes.map((entry) => (
              <p key={entry} className="text-[14px] text-[#4a4a4a]">
                {entry}
              </p>
            ))}
            {note === null ? (
              <button type="button" onClick={() => setNote('')} className={`self-start ${textLink} text-[13px]`}>
                Add note
              </button>
            ) : (
              <form noValidate onSubmit={saveNote} className="flex flex-col gap-2.5 leading-[normal]">
                <TextAreaField
                  label="New note (only staff can see it)"
                  autoFocus
                  value={note}
                  error={noteError}
                  onChange={(event) => {
                    setNote(event.target.value)
                    setNoteError('')
                  }}
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    Save note
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setNote(null)
                      setNoteError('')
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
      {messaging && (
        <MessageModal
          to={`To ${customer.name} · ${customer.phone}`}
          firstName={firstNameOf(customer)}
          city={cityOf(customer)}
          onClose={() => setMessaging(false)}
          onSend={({ text }) => {
            setMessaging(false)
            setNotice(openWhatsApp(customer.phone, text) ? `WhatsApp opened with your message for ${customer.name}. Press send there.` : `${customer.name} has no phone number to message.`)
          }}
        />
      )}
    </>
  )
}

export default CustomerDetail
