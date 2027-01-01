import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import minusIcon from '../assets/icons/basket-minus-13.svg'
import plusIcon from '../assets/icons/basket-plus-13.svg'
import MobilePageBar from '../components/MobilePageBar'
import ReturnNotFound from '../components/ReturnNotFound'
import ReturnOption from '../components/ReturnOption'
import ReturnPhotos from '../components/ReturnPhotos'
import { keepReturnPhotos } from '../components/returnPhotoStore'
import { formatMoney } from '../data/basket'
import { getReturnReason, refundSummary, returnMethods, returnPolicy, returnReasons } from '../data/returns'
import { useOrders } from '../orders/orders'
import Icon from '../../../shared/components/Icon'

const steps = [
  { id: 'items', label: 'Items' },
  { id: 'reason', label: 'Reason' },
  { id: 'method', label: 'Return method' },
]

const messages = {
  items: 'Choose at least one item to return.',
  reason: 'Choose a reason for the return.',
  method: 'Choose how to send it back.',
}

// "Ribbed Tumblers, Set of 4" → "Ribbed Tumblers" for the refund rows.
const shortName = (item) => item.name.split(',')[0]

const primaryButton =
  'flex w-full items-center justify-center rounded-[10px] bg-brand px-5 py-4 text-[15px] leading-[normal] font-semibold text-white transition-colors hover:bg-[#5a2410] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand lg:px-[22px] lg:py-[13px] lg:text-[14px] lg:leading-[1.5]'
const link = 'rounded-[4px] hover:text-[#111] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

// One step of the form: a card on desktop; on mobile only the current step is shown.
function Section({ id, title, error, shown, onTouch, children }) {
  return (
    <section
      id={`return-${id}`}
      aria-labelledby={`return-${id}-title`}
      onChangeCapture={onTouch}
      className={`w-full scroll-mt-4 flex-col gap-[18px] lg:flex lg:gap-3 lg:rounded-[14px] lg:border lg:border-line lg:p-6 ${shown ? 'flex' : 'hidden'}`}
    >
      <h2 id={`return-${id}-title`} className="text-[17px] leading-[1.5] font-semibold text-[#111] lg:text-[18px]">
        {title}
      </h2>
      {children}
      {error && (
        <p role="alert" className="text-[13px] leading-[1.4] text-sale">
          {error}
        </p>
      )}
    </section>
  )
}

function Thumb({ item, className }) {
  return (
    <span aria-hidden className={`shrink-0 overflow-hidden rounded-[10px] bg-[#f5f5f5] ${className}`}>
      {item.image && <img src={item.image} alt="" loading="lazy" className="size-full object-cover mix-blend-multiply" />}
    </span>
  )
}

function ItemText({ item, quantity = item.quantity }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5 leading-[1.5]">
      <span className="text-[14px] font-semibold text-[#111] lg:text-[15px]">{item.name}</span>
      <span className="text-[12px] text-[#6b6b6b] lg:text-[13px]">
        {[formatMoney(item.price), item.option, `Qty ${quantity}`].filter(Boolean).join(' · ')}
      </span>
    </span>
  )
}

function Quantity({ item, value, onChange }) {
  const button = 'flex size-8 items-center justify-center rounded-[8px] hover:bg-[#f5f5f5] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-brand'
  return (
    <div role="group" aria-label={`Quantity of ${item.name} to return`} className="flex shrink-0 items-center rounded-[10px] border border-line">
      <button type="button" aria-label="Return one fewer" disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        <Icon src={minusIcon} />
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-[14px] font-medium text-[#111]">
        {value}
      </span>
      <button type="button" aria-label="Return one more" disabled={value >= item.quantity} onClick={() => onChange(value + 1)} className={button}>
        <Icon src={plusIcon} />
      </button>
    </div>
  )
}

// "4.4 Return request". Desktop shows the three steps on one page; mobile walks through them.
function ReturnRequestForm({ order }) {
  const navigate = useNavigate()
  const { createReturn } = useOrders()
  const items = order.items ?? []

  const [step, setStep] = useState(0)
  const [quantities, setQuantities] = useState({}) // { [item key]: quantity to return }
  const [reason, setReason] = useState('')
  const [method, setMethod] = useState(returnMethods[0].id)
  const [photos, setPhotos] = useState([])
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)

  // Previews are local object URLs. Those of a submitted return are kept for its status page.
  const livePhotos = useRef(photos)
  const submitted = useRef(false)
  useEffect(() => {
    livePhotos.current = photos
  }, [photos])
  useEffect(
    () => () => {
      if (!submitted.current) livePhotos.current.forEach((photo) => URL.revokeObjectURL(photo.url))
    },
    [],
  )

  const selection = items.filter((item) => quantities[item.key]).map((item) => ({ key: item.key, quantity: quantities[item.key] }))
  const refund = refundSummary(order, selection, reason)
  const photoLabel = getReturnReason(reason)?.photo

  const clearError = (field) => setErrors((current) => ({ ...current, [field]: undefined }))
  const setQuantity = (key, quantity) => {
    setQuantities((current) => ({ ...current, [key]: quantity }))
    clearError('items')
  }

  const addPhotos = (files) => {
    const room = returnPolicy.maxPhotos - photos.length
    // Photos over 8 MB are left out: they are slow to send on a phone connection.
    const added = files
      .filter((file) => file.size <= 8 * 1024 * 1024)
      .slice(0, room)
      .map((file) => ({ id: `${file.name}-${file.lastModified}-${Math.random()}`, name: file.name, url: URL.createObjectURL(file), file }))
    setPhotos((current) => [...current, ...added])
  }
  const removePhoto = (id) => {
    const photo = photos.find((entry) => entry.id === id)
    if (photo) URL.revokeObjectURL(photo.url)
    setPhotos((current) => current.filter((entry) => entry.id !== id))
  }

  const check = () => ({
    items: selection.length ? undefined : messages.items,
    reason: reason ? undefined : messages.reason,
    method: method ? undefined : messages.method,
  })

  const goTo = (index) => {
    setStep(index)
    window.scrollTo({ top: 0 })
  }

  // Mobile "Continue": only the step on screen has to be complete.
  const next = () => {
    const field = steps[step].id
    const error = check()[field]
    setErrors((current) => ({ ...current, [field]: error }))
    if (!error) goTo(step + 1)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    const found = check()
    setErrors(found)
    const firstBad = steps.findIndex((entry) => found[entry.id])
    if (firstBad >= 0) {
      setStep(firstBad)
      document.getElementById(`return-${steps[firstBad].id}`)?.scrollIntoView({ block: 'start' })
      return
    }
    const attached = photoLabel ? photos : []
    setBusy(true)
    let created
    try {
      created = await createReturn({ orderId: order.id, items: selection, reason, note: '', method, photos: attached })
    } catch (failure) {
      setBusy(false)
      setStep(steps.length - 1)
      setErrors({ method: failure.message })
      return
    }
    submitted.current = true
    keepReturnPhotos(created.id, attached)
    navigate(`/returns/${created.id}`)
  }

  const last = step === steps.length - 1

  return (
    <>
      <MobilePageBar title="Return an item" />
      <form noValidate onSubmit={submit} className="flex flex-col gap-[18px] px-4 pt-2 pb-10 lg:gap-7 lg:px-14 lg:pt-10 lg:pb-24">
        <div className="hidden flex-col gap-1.5 lg:flex">
          <nav aria-label="Breadcrumb" className="text-[13px] leading-[1.5] text-[#6b6b6b]">
            <Link to="/orders" className={link}>
              Orders
            </Link>
            {' / '}
            <Link to={`/orders/${order.id}`} className={link}>
              {order.id}
            </Link>
            {' / '}
            <span aria-current="page">Return</span>
          </nav>
          <h1 className="text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-[#111]">Return an item</h1>
          <p className="text-[15px] leading-[1.5] text-[#6b6b6b]">{returnPolicy.intro}</p>
        </div>

        {/* Desktop: step chips that jump to a section. */}
        <ol className="hidden gap-2 lg:flex">
          {steps.map((entry, index) => (
            <li key={entry.id}>
              <button
                type="button"
                aria-current={index === step ? 'step' : undefined}
                onClick={() => {
                  setStep(index)
                  document.getElementById(`return-${entry.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`rounded-[10px] border px-4 py-[9px] text-[13px] leading-[1.5] font-medium whitespace-pre transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                  index <= step ? 'border-brand bg-brand text-white' : 'border-line bg-white text-[#111] hover:border-[#111]'
                }`}
              >
                {`${index + 1}  ${entry.label}`}
              </button>
            </li>
          ))}
        </ol>

        {/* Mobile: where we are in the three steps. */}
        <div className="flex flex-col gap-[18px] lg:hidden">
          <p className="text-[13px] leading-[1.5] font-semibold text-[#6b6b6b]">
            Step {step + 1} of {steps.length} · {steps[step].label}
          </p>
          <div aria-hidden className="flex gap-1.5">
            {steps.map((entry, index) => (
              <span key={entry.id} className={`h-1 flex-1 rounded-[4px] ${index <= step ? 'bg-[#111]' : 'bg-line'}`} />
            ))}
          </div>
          {step > 0 && (
            <ul className="flex flex-col gap-2">
              {selection.map(({ key, quantity }) => {
                const item = items.find((entry) => entry.key === key)
                return (
                  <li key={key} className="flex items-center gap-3 rounded-[12px] border border-line bg-white p-3">
                    <Thumb item={item} className="size-[52px]" />
                    <ItemText item={item} quantity={quantity} />
                    <button type="button" onClick={() => goTo(0)} className={`text-[13px] leading-[1.5] font-medium text-[#111] ${link}`}>
                      Edit<span className="sr-only"> items</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-col gap-[18px] lg:flex-row lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-[18px] lg:gap-6">
            <Section id="items" title="Which items are you returning?" error={errors.items} shown={step === 0} onTouch={() => setStep(0)}>
              <ul className="flex flex-col gap-3">
                {items.map((item) => {
                  const chosen = quantities[item.key] > 0
                  return (
                    <li
                      key={item.key}
                      className={`flex items-center gap-3 rounded-[12px] bg-white pr-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand lg:rounded-[14px] lg:pr-[14px] ${
                        chosen ? 'border-[1.5px] border-[#111]' : `border hover:border-[#ccc] ${errors.items ? 'border-sale' : 'border-line'}`
                      }`}
                    >
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 pl-3 lg:gap-[14px] lg:py-[14px] lg:pl-[14px]">
                        <input type="checkbox" checked={chosen} onChange={(event) => setQuantity(item.key, event.target.checked ? item.quantity : 0)} className="sr-only" />
                        <span aria-hidden className={`size-5 shrink-0 rounded-[6px] border-[1.5px] ${chosen ? 'border-[#111] bg-[#111]' : 'border-[#ccc] bg-white'}`} />
                        <Thumb item={item} className="size-[52px] lg:size-14" />
                        <ItemText item={item} />
                      </label>
                      {chosen && item.quantity > 1 && <Quantity item={item} value={quantities[item.key]} onChange={(quantity) => setQuantity(item.key, quantity)} />}
                    </li>
                  )
                })}
              </ul>
            </Section>

            <Section id="reason" title="What’s the reason?" error={errors.reason} shown={step === 1} onTouch={() => setStep(1)}>
              <div role="radiogroup" aria-labelledby="return-reason-title" className="flex flex-col gap-[18px] lg:gap-3">
                {returnReasons.map((option) => (
                  <ReturnOption
                    key={option.id}
                    name="return-reason"
                    value={option.id}
                    checked={reason === option.id}
                    onChange={(value) => {
                      setReason(value)
                      clearError('reason')
                    }}
                    label={option.label}
                    note={option.note}
                    mobileNote={option.mobileNote}
                    invalid={Boolean(errors.reason)}
                  />
                ))}
              </div>
              {photoLabel && <ReturnPhotos label={photoLabel} photos={photos} max={returnPolicy.maxPhotos} onAdd={addPhotos} onRemove={removePhoto} />}
            </Section>

            <Section id="method" title="How should we collect it?" error={errors.method} shown={step === 2} onTouch={() => setStep(2)}>
              <div role="radiogroup" aria-labelledby="return-method-title" className="flex flex-col gap-[18px] lg:gap-3">
                {returnMethods.map((option) => (
                  <ReturnOption key={option.id} name="return-method" value={option.id} checked={method === option.id} onChange={setMethod} label={option.label} note={option.note} />
                ))}
              </div>
            </Section>

            {/* Mobile refund note and step button. */}
            <div className="flex flex-col gap-[18px] lg:hidden">
              {selection.length > 0 && (
                <div aria-live="polite" className="flex flex-col gap-1 rounded-[14px] bg-[#edf7f0] p-[14px] leading-[1.5] text-[#027a48]">
                  <p className="text-[14px] font-semibold">
                    Refund {formatMoney(refund.total)} to {refund.to}
                  </p>
                  <p className="text-[12px]">
                    {refund.delivery > 0 && `Includes ${formatMoney(refund.delivery)} delivery. `}
                    {returnPolicy.refundTiming.charAt(0).toUpperCase() + returnPolicy.refundTiming.slice(1)}
                  </p>
                </div>
              )}
              {last ? (
                <button type="submit" className={primaryButton}>
                  Submit return request
                </button>
              ) : (
                <button type="button" onClick={next} className={primaryButton}>
                  Continue
                </button>
              )}
              {step > 0 && (
                <button type="button" onClick={() => goTo(step - 1)} className={`self-center text-[14px] leading-[1.5] font-semibold text-[#111] ${link}`}>
                  Back
                </button>
              )}
            </div>
          </div>

          <aside aria-labelledby="return-refund-title" className="sticky top-4 hidden w-[420px] shrink-0 flex-col gap-3 rounded-[12px] border border-line bg-white p-6 lg:flex">
            <h2 id="return-refund-title" className="text-[18px] leading-[1.5] font-semibold text-[#111]">
              Your refund
            </h2>
            {refund.lines.length === 0 && <p className="text-[14px] leading-[1.5] text-[#6b6b6b]">Choose the items you’re returning to see your refund.</p>}
            <dl aria-live="polite" className="flex flex-col gap-3 leading-[1.5]">
              {refund.lines.map((line) => (
                <div key={line.key} className="flex items-start justify-between gap-3 text-[14px]">
                  <dt className="min-w-0 text-[#4a4a4a]">
                    {shortName(line.item)} × {line.quantity}
                  </dt>
                  <dd className="font-medium whitespace-nowrap text-[#111]">{formatMoney(line.amount)}</dd>
                </div>
              ))}
              <div className="flex items-start justify-between gap-3 text-[14px]">
                <dt className="text-[#4a4a4a]">Delivery refund</dt>
                <dd className="font-medium whitespace-nowrap text-[#111]">{formatMoney(refund.delivery)}</dd>
              </div>
              <div className="flex items-start justify-between gap-3 text-[#111]">
                <dt className="text-[16px] font-semibold">Refund total</dt>
                <dd className="text-[20px] font-bold whitespace-nowrap">{formatMoney(refund.total)}</dd>
              </div>
            </dl>
            <p className="text-[13px] leading-[1.5] text-[#4a4a4a]">
              Back to {refund.to}, {returnPolicy.refundTiming}
            </p>
            <button type="submit" className={primaryButton}>
              Submit return request
            </button>
            <p className="text-[12px] leading-[1.5] text-[#6b6b6b]">{returnPolicy.updates}</p>
          </aside>
        </div>
      </form>
    </>
  )
}

function ReturnRequest() {
  const { id } = useParams()
  const { getOrder, getOrderReturn } = useOrders()
  const order = getOrder(id)
  if (!order) return <ReturnNotFound title="We can’t find that order" text={`There is no order ${id} to return items from.`} />
  // One return at a time, and only for an order that has arrived.
  const existing = getOrderReturn(order.id)
  if (existing) return <Navigate to={`/returns/${existing.id}`} replace />
  if (order.status !== 'delivered') {
    const text = order.status === 'cancelled' ? `Order ${order.id} was cancelled, so there is nothing to return.` : `Order ${order.id} hasn’t been delivered yet. You can return items once it arrives.`
    return <ReturnNotFound title="This order can’t be returned" text={text} />
  }
  // Keyed so the form starts afresh when the route moves to another order.
  return <ReturnRequestForm key={order.id} order={order} />
}

export default ReturnRequest
