import { useCallback, useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import truckIcon from '../../assets/delivery/truck-18.svg'
import plusIcon from '../../assets/icons/plus-white-16.svg'
import Avatar from '../../components/Avatar'
import Button from '../../components/Button'
import FilterSelect from '../../components/FilterSelect'
import PageHeader from '../../components/PageHeader'
import StatusPill from '../../components/StatusPill'
import Toggle from '../../components/Toggle'
import OptionModal from '../../components/delivery/OptionModal'
import { focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { supabase } from '../../../shared/lib/supabase'
import { deliveriesToday, deliveryStats, formatTime, parseTime, ridersToday } from '../../data/delivery'
import { formatGhs } from '../../data/orders'
import { useRiders } from '../../data/ridersStore'
import { useAdmin } from '../../session/admin'
import { useOrders } from '../../session/orders'

const noteTones = { success: 'text-[#027a48]', danger: 'text-[#a80000]', muted: 'text-[#6b6b6b]' }
const panel = 'rounded-[18px] border border-[#e7e5e1] bg-white'
const quietLink = `rounded-[4px] text-[13px] font-semibold whitespace-nowrap text-[#5b5853] hover:text-[#1f1d1a] hover:underline ${focusRing}`

const all = { value: 'all', label: 'All' }
const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const denied = 'Only owners and managers can change delivery settings.'
const failed = 'That change couldn’t be saved. Check your connection and try again.'

// One of the two settings under the options. The box keeps what is typed; the page uses the last valid value.
function SettingField({ label, prefix, error, ...props }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-1 basis-[220px] flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium text-[#1f1d1a]">
        {label}
      </label>
      <div className={`flex items-center gap-1 rounded-[10px] border bg-white px-[14px] py-3 text-[14px] text-[#1f1d1a] focus-within:border-brand ${error ? 'border-[#b42318]' : 'border-[#d2d0cc]'}`}>
        {prefix && <span>{prefix}</span>}
        <input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} autoComplete="off" className="min-w-0 flex-1 bg-transparent outline-none" {...props} />
      </div>
      {error && (
        <p id={`${id}-error`} className="text-[12px] font-medium text-[#b42318]">
          {error}
        </p>
      )}
    </div>
  )
}

// Delivery options are the rows of public.delivery_options; the free-delivery amount, the standard fee and the
// same-day cut-off are in the store's settings. The shop reads the same figures (see migration 0013).
function Delivery() {
  const { storeId } = useAdmin()
  const { orders: allOrders } = useOrders()
  const { riders } = useRiders()
  // null until read: { rows: delivery_options rows, settings: store_settings.delivery }
  const [data, setData] = useState(null)
  const [freeOverText, setFreeOverText] = useState('')
  const [cutoffText, setCutoffText] = useState('')
  // null, 'new' or the id of the option being edited.
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState({ text: '', bad: false })
  const [method, setMethod] = useState('all')
  const [rider, setRider] = useState('all')

  const read = useCallback(async () => {
    const [options, settings] = await Promise.all([supabase.from('delivery_options').select('*').order('position').order('created_at'), supabase.from('store_settings').select('delivery').eq('store_id', storeId).maybeSingle()])
    if (options.error || settings.error) return { error: options.error ?? settings.error }
    return { rows: options.data, settings: settings.data?.delivery ?? {} }
  }, [storeId])
  const show = useCallback((next) => {
    if (next.error) return setNotice({ text: 'Delivery settings couldn’t be loaded. Check your connection and reload the page.', bad: true })
    setData(next)
    setFreeOverText(String(next.settings.free_from ?? 500))
    return setCutoffText(next.settings.cutoff ?? '12:00pm')
  }, [])
  useEffect(() => {
    read().then(show)
  }, [read, show])

  // Runs one change, says how it went, and reads everything again. `.select()` on a change shows whether the
  // access rules let it through: staff who are not managers change nothing.
  const save = async (request, done) => {
    const { data: changed, error } = await request
    if (error) console.error('Could not save delivery settings', error)
    setNotice(error ? { text: error.code === '42501' ? denied : failed, bad: true } : changed?.length === 0 ? { text: denied, bad: true } : { text: done, bad: false })
    show(await read())
  }
  const saveSettings = (patch, done) => save(supabase.from('store_settings').update({ delivery: { ...data.settings, ...patch } }).eq('store_id', storeId).select('store_id'), done)

  if (!data)
    return (
      <p role="status" className={notice.text ? 'text-[13px] font-medium text-[#b42318]' : 'sr-only'}>
        {notice.text}
      </p>
    )

  const freeOver = Number(data.settings.free_from ?? 500)
  const standardFee = Number(data.settings.standard_fee ?? 30)
  const cutoff = parseTime(data.settings.cutoff ?? '12:00pm') ?? parseTime('12:00pm')
  const freeOverValid = /^\d+$/.test(freeOverText.trim())
  const cutoffValid = Boolean(parseTime(cutoffText))

  // What shoppers see at checkout. An option without a fee of its own is the standard one.
  const options = data.rows.map((row) => ({
    id: row.id,
    name: row.name,
    detail: row.fee === null ? `${row.note} · free over GHS ${freeOver.toLocaleString('en-GB')}` : row.note,
    note: row.note,
    price: row.fee === null ? standardFee : Number(row.fee),
    on: row.is_active,
    standard: row.fee === null,
  }))
  const editingOption = options.find((option) => option.id === editing)

  const toggleOption = (option, on) => save(supabase.from('delivery_options').update({ is_active: on }).eq('id', option.id).select('id'), `${option.name} is now ${on ? 'shown' : 'hidden'} at checkout.`)

  const saveOption = (values) => {
    if (editing === 'new') {
      const code = `${slug(values.name) || 'option'}-${Date.now().toString(36)}`
      save(supabase.from('delivery_options').insert({ code, name: values.name, note: values.detail, fee: values.price, position: data.rows.length + 1 }).select('id'), `${values.name} added. Shoppers can choose it at checkout.`)
    } else if (editingOption.standard) {
      // The standard option's fee is the store's standard fee.
      save(supabase.from('delivery_options').update({ name: values.name, note: values.detail }).eq('id', editing).select('id'), `${values.name} saved.`).then(() => values.price !== standardFee && saveSettings({ standard_fee: values.price }, `${values.name} saved.`))
    } else {
      save(supabase.from('delivery_options').update({ name: values.name, note: values.detail, fee: values.price }).eq('id', editing).select('id'), `${values.name} saved.`)
    }
    setEditing(null)
  }

  const orders = allOrders.filter((order) => order.store === storeId)
  const today = ridersToday(riders, orders)
  const roadToday = today.filter((entry) => entry.active).map((entry) => ({ name: entry.name, initials: entry.initials, detail: [entry.zone, `${entry.orders.length} order${entry.orders.length === 1 ? '' : 's'}`].filter(Boolean).join(' · '), status: entry.orders.length ? 'On the road' : 'Available', tone: entry.orders.length ? 'info' : 'neutral' }))
  const todaysDeliveries = deliveriesToday(orders)
  const methodFilters = [all, ...[...new Set(todaysDeliveries.map((delivery) => delivery.method))].map((entry) => ({ value: entry, label: entry }))]
  const riderFilters = [all, ...[...new Set(todaysDeliveries.map((delivery) => delivery.rider ?? 'none'))].map((entry) => ({ value: entry, label: entry === 'none' ? 'Not assigned' : entry }))]
  const shown = todaysDeliveries.filter((delivery) => (method === 'all' || delivery.method === method) && (rider === 'all' || (delivery.rider ?? 'none') === rider))

  return (
    <>
      <PageHeader
        title="Delivery"
        actions={
          <>
            <Button variant="secondary" to="/admin/delivery/failed">
              Failed deliveries
            </Button>
            <Button variant="secondary" to="/admin/delivery/tracking">
              Live tracking
            </Button>
            <Button icon={plusIcon} onClick={() => setEditing('new')}>
              Add delivery option
            </Button>
          </>
        }
      >
        Set delivery fees, assign riders and see what’s on the road today.
      </PageHeader>
      <div className="flex flex-wrap gap-4">
        {deliveryStats(orders, today, options.filter((option) => option.on).length).map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-1 basis-[220px] flex-col gap-[14px] rounded-[18px] border border-line bg-white px-5 py-[18px]">
            <p className="text-[14px] font-medium text-[#4a4a4a]">{stat.label}</p>
            <p className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 whitespace-nowrap">
              <span className="text-[30px] font-semibold text-[#111]">{stat.value}</span>
              <span className={`text-[12px] font-medium ${noteTones[stat.tone]}`}>{stat.note}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <section aria-labelledby="admin-delivery-options" className={`${panel} flex w-full min-w-0 flex-1 flex-col gap-4 px-6 py-[22px]`}>
          <div className="flex flex-col gap-0.5">
            <h2 id="admin-delivery-options" className="text-[14px] font-semibold text-[#1f1d1a]">
              Delivery options and fees
            </h2>
            <p className="text-[12px] text-[#7a7772]">Shown to shoppers at checkout</p>
          </div>
          <p role="status" className={notice.text ? `-my-1 text-[13px] font-medium ${notice.bad ? 'text-[#b42318]' : 'text-[#027a48]'}` : 'sr-only'}>
            {notice.text}
          </p>
          <ul className="flex flex-col gap-4">
            {options.map((option) => (
              <li key={option.id} className="flex flex-wrap items-center gap-[14px] rounded-[14px] border border-[#e7e5e1] px-4 py-[14px]">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#f5f5f5]">
                  <img src={truckIcon} alt="" />
                </span>
                <div className="flex min-w-0 flex-1 basis-[160px] flex-col gap-0.5">
                  <span className="truncate text-[14px] font-semibold text-[#1f1d1a]">{option.name}</span>
                  <span className="truncate text-[12px] text-[#7a7772]">{option.detail}</span>
                </div>
                <span className={`text-[15px] font-semibold whitespace-nowrap ${option.price == null ? 'text-[#7a7772]' : 'text-[#1f1d1a]'}`}>{option.price == null ? '—' : formatGhs(option.price)}</span>
                <Toggle checked={option.on} onChange={(on) => toggleOption(option, on)} aria-label={`Offer ${option.name} at checkout`} />
                <button type="button" onClick={() => setEditing(option.id)} aria-label={`Edit ${option.name}`} className={quietLink}>
                  Edit
                </button>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-start gap-3 pt-1">
            <SettingField
              label="Free delivery when order is over"
              prefix="GHS"
              inputMode="numeric"
              value={freeOverText}
              error={freeOverValid ? '' : 'Enter a whole amount in GHS, for example 500'}
              onChange={(event) => setFreeOverText(event.target.value)}
              // Saved once the box is left.
              onBlur={() => freeOverValid && Number(freeOverText) !== freeOver && saveSettings({ free_from: Number(freeOverText) }, `Delivery is now free on orders over GHS ${Number(freeOverText).toLocaleString('en-GB')}.`)}
            />
            <SettingField
              label="Same-day cut-off time"
              value={cutoffText}
              error={cutoffValid ? '' : 'Enter a time such as 12:00pm'}
              onChange={(event) => setCutoffText(event.target.value)}
              // Tidy what was typed ("1pm" → "1:00pm") and save it once the box is left.
              onBlur={() => {
                if (!cutoffValid) return
                const tidy = formatTime(parseTime(cutoffText))
                setCutoffText(tidy)
                if (tidy !== formatTime(cutoff)) saveSettings({ cutoff: tidy }, `Same-day orders now close at ${tidy}.`)
              }}
            />
          </div>
        </section>
        <section aria-labelledby="admin-delivery-riders" className={`${panel} flex w-full flex-col gap-3 px-6 py-[22px] lg:w-[360px] lg:shrink-0`}>
          <div className="flex items-center gap-3">
            <h2 id="admin-delivery-riders" className="min-w-0 flex-1 text-[17px] font-semibold text-[#1f1d1a]">
              On the road today
            </h2>
            <Link to="/admin/delivery/riders" className={quietLink}>
              Manage
            </Link>
          </div>
          <ul className="flex flex-col gap-3">
            {roadToday.length === 0 && <li className="py-2.5 text-[13px] text-[#7a7772]">No riders yet. Add them under Manage.</li>}
            {roadToday.map((entry) => (
              <li key={entry.name} className="flex items-center gap-2.5 border-b border-[#e7e5e1] py-2.5">
                <Avatar initials={entry.initials} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[14px] font-medium text-[#1f1d1a]">{entry.name}</span>
                  <span className="truncate text-[12px] text-[#7a7772]">{entry.detail}</span>
                </div>
                <StatusPill tone={entry.tone}>{entry.status}</StatusPill>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        <h2 className="min-w-0 flex-1 basis-[200px] text-[18px] font-semibold text-[#1f1d1a]">Today’s deliveries</h2>
        <FilterSelect label="Method" value={method} options={methodFilters} onChange={setMethod} />
        <FilterSelect label="Rider" value={rider} options={riderFilters} onChange={setRider} />
      </div>
      <div className={`${panel} overflow-hidden`}>
        <div className="relative overflow-x-auto">
          <table className={`${table.table} min-w-[1040px]`}>
            <colgroup>
              <col className="w-[118px]" />
              <col />
              <col className="w-[210px]" />
              <col className="w-[98px]" />
              <col className="w-[124px]" />
              <col className="w-[138px]" />
              <col className="w-[160px]" />
            </colgroup>
            <thead>
              <tr className={table.headRow}>
                <th scope="col" className={`${table.headCell} pr-[14px] pl-5`}>Order</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Customer</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Area · GPS</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Method</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Rider</th>
                <th scope="col" className={`${table.headCell} pr-[14px]`}>Arrival</th>
                <th scope="col" className={`${table.headCell} pr-5`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((delivery) => (
                <tr key={delivery.id} className={table.row}>
                  <td className={`${table.cell} pr-[14px] pl-5 whitespace-nowrap`}>
                    <Link to={`/admin/orders/${delivery.id}`} className={`rounded-[4px] after:absolute after:inset-0 ${focusRing}`}>
                      {delivery.id}
                    </Link>
                  </td>
                  <td className="py-[14px] pr-[14px]">
                    <div className="flex items-center gap-2.5">
                      <Avatar initials={delivery.customer.initials} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className={table.title}>{delivery.customer.name}</span>
                        <span className={table.sub}>{delivery.customer.phone}</span>
                      </div>
                    </div>
                  </td>
                  <td className={`${table.cell} truncate pr-[14px]`}>
                    {delivery.area} · {delivery.gps}
                  </td>
                  <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{delivery.method}</td>
                  <td className={`${table.cell} truncate pr-[14px]`}>{delivery.rider ?? 'Not assigned'}</td>
                  <td className={`${table.cell} pr-[14px] whitespace-nowrap`}>{delivery.arrival}</td>
                  <td className="py-[14px] pr-5">
                    <StatusPill tone={delivery.tone}>{delivery.status}</StatusPill>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[14px] text-[#5b5853]">
                    No deliveries today match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {editing && <OptionModal option={editingOption ? { name: editingOption.name, detail: editingOption.note, price: editingOption.price } : undefined} onSave={saveOption} onClose={() => setEditing(null)} />}
    </>
  )
}

export default Delivery
