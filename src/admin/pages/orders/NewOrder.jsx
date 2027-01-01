import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import chatIcon from '../../assets/orders/chat-white-16.svg'
import phoneIcon from '../../assets/orders/phone-16.svg'
import searchIcon from '../../assets/orders/search-field-16.svg'
import Button from '../../components/Button'
import Field from '../../components/Field'
import PageHeader from '../../components/PageHeader'
import SelectField from '../../components/SelectField'
import RadioCard from '../../components/orders/RadioCard'
import { card, focusRing } from '../../components/styles'
import { formatGhs, formatGhsExact, loadDeliveryChoices } from '../../data/orders'
import { emptyDraft, orderAreas, orderCatalog, paymentOptions } from '../../data/ordersCatalog'
import { useCatalogue } from '../../data/productsStore'
import { initialsOf } from '../../data/staff'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const digits = (text) => text.replace(/\D/g, '')
const cell = 'py-[14px] text-[14px] text-[#111]'
const head = 'py-3 text-left text-[11px] font-semibold whitespace-nowrap text-[#6b6b6b]'
const iconInput = 'flex items-center gap-2 border bg-white px-[14px] py-[11px] focus-within:border-brand'
const textInput = 'w-full min-w-0 bg-transparent text-[14px] font-medium text-[#111] outline-none placeholder:font-normal placeholder:text-[#6b6b6b]'

function NewOrder() {
  const navigate = useNavigate()
  const { orders, addOrder, nextOrderId } = useOrders()
  const { storeId } = useAdmin()
  const { products } = useCatalogue()
  const catalog = useMemo(() => orderCatalog(products, storeId), [products, storeId])
  const [draft, setDraft] = useState(emptyDraft)
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)
  const [choices, setChoices] = useState([])
  const showChoices = useCallback((loaded) => setChoices(loaded), [])
  useEffect(() => {
    loadDeliveryChoices(storeId).then(showChoices)
  }, [storeId, showChoices])
  const search = useRef(null)
  const set = (patch) => {
    setDraft((current) => ({ ...current, ...patch }))
    setNotice('')
  }

  // A line whose product has since been removed from the catalogue drops out.
  const lines = draft.lines.flatMap((line) => {
    const item = catalog.find((entry) => entry.id === line.id)
    return item ? [{ ...item, qty: line.qty }] : []
  })
  const units = lines.reduce((sum, line) => sum + line.qty, 0)
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0)
  // The store's delivery options with the fee each gives this basket. Empty until read.
  const choice = choices.find((entry) => entry.value === draft.method) ?? choices[0]
  const method = { label: choice?.label ?? 'Delivery', fee: choice ? choice.fee(subtotal) : 0 }
  const methodOptions = choices.map((entry) => ({ value: entry.value, label: `${entry.label} · ${entry.fee(subtotal) ? formatGhs(entry.fee(subtotal)) : 'Free'}` }))
  const total = subtotal + method.fee
  const payment = paymentOptions.find((option) => option.id === draft.payment)

  // Earlier orders from this number, newest first.
  const history = digits(draft.phone).length === 10 ? orders.filter((order) => digits(order.customer.phone) === digits(draft.phone)) : []
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const results = words.length ? catalog.filter((product) => words.every((word) => `${product.name} ${product.sku}`.toLowerCase().includes(word))) : []

  const errors = {
    phone: digits(draft.phone).length === 10 ? '' : 'Enter a 10-digit number, like 024 900 3321.',
    name: draft.name.trim() ? '' : 'Enter the customer’s name.',
    lines: lines.length ? '' : 'Add at least one item.',
    address: draft.method === 'pickup' || draft.address.trim() ? '' : 'Enter an address or landmark for the rider.',
    reference: draft.payment !== 'paid' || draft.reference.trim() ? '' : 'Enter the transfer reference.',
  }
  const shown = (key) => (submitted ? errors[key] : '')

  const add = (id) => {
    set({ lines: draft.lines.some((line) => line.id === id) ? draft.lines.map((line) => (line.id === id ? { ...line, qty: line.qty + 1 } : line)) : [...draft.lines, { id, qty: 1 }] })
    setQuery('')
  }
  const setQty = (id, qty) => set({ lines: draft.lines.map((line) => (line.id === id ? { ...line, qty: Math.max(1, Math.min(99, qty || 1)) } : line)) })

  const basket = lines.map((line) => `${line.qty > 1 ? `${line.qty}× ` : ''}${line.short}`).join(', ')
  const closing = { link: `Pay securely here: homeandco.com.gh/pay/${nextOrderId}`, 'on-delivery': 'Pay the rider by cash or MoMo when it arrives.', paid: 'We’ve received your payment. Thank you!' }[draft.payment]
  const message = `Hi ${draft.name.trim() || 'there'}, here’s your HOME & CO. order (${formatGhsExact(total)}): ${basket || 'no items yet'}. ${closing}`

  const create = async (event) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.values(errors).some(Boolean) || saving) return
    setSaving(true)
    const area = orderAreas.find((entry) => entry.value === draft.area)
    const known = history[0]?.customer
    const order = await addOrder({
      placed: 'Just now',
      source: 'WhatsApp',
      customer: { ...known, name: draft.name.trim(), initials: initialsOf(draft.name), phone: draft.phone.trim(), area: area.value, region: area.region, address: draft.address.trim() || area.value, gps: undefined, history: known ? known.history : 'First order' },
      items: lines.map(({ id, productId, name, image, price, qty, sku, options }) => ({ variantId: id, productId, name, image, price, qty, sku, options })),
      delivery: choice?.value ?? draft.method,
      deliveryInfo: method,
      status: payment.orderStatus,
      payment: draft.payment === 'paid' ? { ...payment.payment, reference: draft.reference.trim() } : payment.payment,
      firstTime: !known,
      messages: [{ text: message, at: 'Today, just now' }],
    })
    setSaving(false)
    if (order.error) {
      setNotice(order.error)
      return
    }
    navigate(`/admin/orders/${order.id}`, { state: { notice: `Order created. Use “Send update” to tell ${draft.name.trim()} on WhatsApp.` } })
  }

  return (
    <form onSubmit={create} noValidate className="contents">
      <PageHeader
        title="New WhatsApp order"
        actions={
          <>
            <Button variant="secondary" onClick={() => setNotice('Draft saved. It stays here until you leave this page.')}>
              Save draft
            </Button>
            <Button type="submit" icon={chatIcon}>
              Create order &amp; send link
            </Button>
          </>
        }
      >
        Enter an order a customer placed by chat.
      </PageHeader>
      <p role="status" className={notice ? '-my-2 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
        {notice}
      </p>
      <div className="flex flex-col items-start gap-6 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-5">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Customer</h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <label htmlFor="new-order-phone" className="text-[12px] font-medium text-[#4a4a4a]">
                  WhatsApp number
                </label>
                <div className={`${iconInput} rounded-[10px] ${shown('phone') ? 'border-[#b42318]' : 'border-line'}`}>
                  <img src={phoneIcon} alt="" className="shrink-0" />
                  <input id="new-order-phone" type="tel" inputMode="tel" autoComplete="off" value={draft.phone} onChange={(event) => set({ phone: event.target.value })} aria-invalid={shown('phone') ? true : undefined} aria-describedby="new-order-phone-note" className={textInput} />
                </div>
                {shown('phone') && <p className="text-[12px] font-medium text-[#b42318]">{shown('phone')}</p>}
              </div>
              <Field label="Name" autoComplete="off" value={draft.name} onChange={(event) => set({ name: event.target.value })} error={shown('name')} className="flex-1" />
            </div>
            <p id="new-order-phone-note" className={`text-[12px] ${history.length ? 'text-[#027a48]' : 'text-[#6b6b6b]'}`}>
              {history.length ? `Returning customer · ${history.length} order${history.length === 1 ? '' : 's'} · last order ${history[0].placed.split(',')[0].toLowerCase()}` : 'New customer · no earlier orders from this number'}
            </p>
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[16px] font-semibold text-[#111]">Items</h2>
              <button type="button" onClick={() => search.current?.focus()} className={`rounded-[4px] text-[13px] font-semibold text-[#111] hover:underline ${focusRing}`}>
                + Add item
              </button>
            </div>
            <div className={`${card} overflow-hidden`}>
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[520px] table-fixed border-collapse">
                  <colgroup>
                    <col />
                    <col className="w-[136px]" />
                    <col className="w-[76px]" />
                    <col className="w-[100px]" />
                    <col className="w-[56px]" />
                  </colgroup>
                  <thead>
                    <tr className="bg-[#f5f5f5]">
                      <th scope="col" className={`${head} pr-4 pl-5`}>Product</th>
                      <th scope="col" className={`${head} pr-4`}>Variant</th>
                      <th scope="col" className={`${head} pr-4`}>Qty</th>
                      <th scope="col" className={`${head} text-right`}>Price</th>
                      <th scope="col" className="pr-5">
                        <span className="sr-only">Remove</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {lines.map((line) => (
                      <tr key={line.id} className="border-t border-line">
                        <td className="py-[14px] pr-4 pl-5">
                          <div className="flex flex-col gap-0.5">
                            <span className="truncate text-[14px] font-semibold text-[#111]">{line.name}</span>
                            <span className="truncate text-[12px] text-[#6b6b6b]">SKU {line.sku}</span>
                          </div>
                        </td>
                        <td className={`${cell} truncate pr-4`}>{line.options}</td>
                        <td className="py-2 pr-4">
                          <input type="number" min="1" max="99" aria-label={`Quantity of ${line.name}`} value={line.qty} onChange={(event) => setQty(line.id, Number(event.target.value))} className="-ml-2 w-[52px] rounded-[8px] border border-transparent px-2 py-1.5 text-[14px] text-[#111] outline-none hover:border-line focus:border-brand" />
                        </td>
                        <td className={`${cell} text-right whitespace-nowrap`}>{formatGhs(line.price * line.qty)}</td>
                        <td className="pr-3 text-right">
                          <button type="button" aria-label={`Remove ${line.name}`} onClick={() => set({ lines: draft.lines.filter((entry) => entry.id !== line.id) })} className={`size-8 rounded-[8px] text-[18px] leading-none text-[#6b6b6b] hover:bg-[#f5f5f5] hover:text-[#111] ${focusRing}`}>
                            ×
                          </button>
                        </td>
                      </tr>
                    ))}
                    {lines.length === 0 && (
                      <tr className="border-t border-line">
                        <td colSpan={5} className={`px-5 py-6 text-center text-[14px] ${shown('lines') ? 'font-medium text-[#b42318]' : 'text-[#6b6b6b]'}`}>
                          {shown('lines') || 'No items yet. Search below to add one.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new-order-search" className="text-[12px] font-medium text-[#4a4a4a]">
                Search products to add
              </label>
              <div className={`${iconInput} rounded-[12px] border-line`}>
                <img src={searchIcon} alt="" className="shrink-0" />
                <input
                  id="new-order-search"
                  ref={search}
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    // Enter adds the top match rather than creating the order.
                    if (event.key !== 'Enter') return
                    event.preventDefault()
                    if (results.length) add(results[0].id)
                  }}
                  placeholder="Type a name or SKU"
                  className={`${textInput} font-normal [&::-webkit-search-cancel-button]:hidden`}
                />
              </div>
              {words.length > 0 && (
                <ul aria-label="Matching products" className="flex flex-col rounded-[12px] border border-line p-1">
                  {results.map((product) => (
                    <li key={product.id}>
                      <button type="button" onClick={() => add(product.id)} className={`flex w-full items-center gap-3 rounded-[8px] px-3 py-2 text-left hover:bg-[#f5f5f5] ${focusRing}`}>
                        <span className="min-w-0 flex-1 truncate text-[14px] font-medium text-[#111]">
                          {product.name} <span className="font-normal text-[#6b6b6b]">· {product.options} · SKU {product.sku}</span>
                        </span>
                        <span className="shrink-0 text-[14px] text-[#111]">{formatGhs(product.price)}</span>
                      </button>
                    </li>
                  ))}
                  {results.length === 0 && <li className="px-3 py-2 text-[13px] text-[#6b6b6b]">No products match “{query.trim()}”.</li>}
                </ul>
              )}
            </div>
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Delivery</h2>
            <div className="flex flex-col gap-4 sm:flex-row">
              <SelectField label="Area" value={draft.area} onChange={(area) => set({ area })} options={orderAreas.map((area) => area.value)} className="flex-1" />
              <SelectField label="Method" value={choice?.value ?? draft.method} onChange={(value) => set({ method: value })} options={methodOptions} className="flex-1" />
            </div>
            <Field label="Address / landmark" autoComplete="off" value={draft.address} onChange={(event) => set({ address: event.target.value })} error={shown('address')} inputClassName="rounded-[12px]" />
          </section>
        </div>
        <div className="flex w-full shrink-0 flex-col gap-5 lg:w-[360px]">
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Summary</h2>
            <dl className="flex flex-col gap-4">
              <div className="flex justify-between gap-4 text-[13px]">
                <dt className="text-[#4a4a4a]">
                  Subtotal ({units} item{units === 1 ? '' : 's'})
                </dt>
                <dd className="font-medium whitespace-nowrap text-[#111]">{formatGhsExact(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-[13px]">
                <dt className="text-[#4a4a4a]">Delivery · {method.label.toLowerCase()}</dt>
                <dd className="font-medium whitespace-nowrap text-[#111]">{formatGhsExact(method.fee)}</dd>
              </div>
              <div className="flex justify-between gap-4 text-[13px]">
                <dt className="text-[#4a4a4a]">Discount</dt>
                <dd className="font-medium whitespace-nowrap text-[#111]">– {formatGhsExact(0)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 text-[#111]">
                <dt className="text-[14px] font-semibold">Total</dt>
                <dd className="text-[22px] font-bold whitespace-nowrap">{formatGhsExact(total)}</dd>
              </div>
            </dl>
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 id="new-order-payment" className="text-[16px] font-semibold text-[#111]">
              Payment
            </h2>
            <div role="radiogroup" aria-labelledby="new-order-payment" className="flex flex-col gap-4">
              {paymentOptions.map((option) => (
                <RadioCard key={option.id} name="payment" checked={draft.payment === option.id} onChange={() => set({ payment: option.id })} title={option.title} detail={option.detail} padding="px-3 py-2.5" />
              ))}
            </div>
            {draft.payment === 'paid' && <Field label="Transfer reference" autoComplete="off" value={draft.reference} onChange={(event) => set({ reference: event.target.value })} error={shown('reference')} placeholder="From the customer’s MoMo or bank message" />}
          </section>
          <section className={`${card} flex flex-col gap-4 p-6`}>
            <h2 className="text-[16px] font-semibold text-[#111]">Message to send on WhatsApp</h2>
            <p className="rounded-[14px] bg-[#dbf7e0] p-[14px] text-[13px] break-words text-[#111]">{message}</p>
          </section>
        </div>
      </div>
    </form>
  )
}

export default NewOrder
