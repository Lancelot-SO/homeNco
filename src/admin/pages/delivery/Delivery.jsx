import { useId, useState } from 'react'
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
import ZoneModal from '../../components/delivery/ZoneModal'
import { focusRing } from '../../components/styles'
import { table } from '../../components/table'
import { deliveryStats, formatTime, parseTime, roadToday, seedCutoff, seedExtraOptions, seedFreeOver, seedZone, shortTime, todaysDeliveries, zoneMethodCopy } from '../../data/delivery'
import { formatGhs } from '../../data/orders'

const noteTones = { success: 'text-[#027a48]', danger: 'text-[#a80000]', muted: 'text-[#6b6b6b]' }
const panel = 'rounded-[18px] border border-[#e7e5e1] bg-white'
const quietLink = `rounded-[4px] text-[13px] font-semibold whitespace-nowrap text-[#5b5853] hover:text-[#1f1d1a] hover:underline ${focusRing}`

const all = { value: 'all', label: 'All' }
const methodFilters = [all, ...[...new Set(todaysDeliveries.map((delivery) => delivery.method))].map((method) => ({ value: method, label: method }))]
const riderFilters = [all, ...[...new Set(todaysDeliveries.map((delivery) => delivery.rider ?? 'none'))].map((rider) => ({ value: rider, label: rider === 'none' ? 'Not assigned' : rider }))]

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

function Delivery() {
  const [zone, setZone] = useState(seedZone)
  const [extras, setExtras] = useState(seedExtraOptions)
  const [freeOver, setFreeOver] = useState(seedFreeOver)
  const [freeOverText, setFreeOverText] = useState(String(seedFreeOver))
  const [cutoff, setCutoff] = useState(parseTime(seedCutoff))
  const [cutoffText, setCutoffText] = useState(seedCutoff)
  // null, 'zone', 'new' or the id of the extra option being edited.
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [method, setMethod] = useState('all')
  const [rider, setRider] = useState('all')

  const freeOverValid = /^\d+$/.test(freeOverText.trim())
  const cutoffValid = Boolean(parseTime(cutoffText))
  const cutoffShort = shortTime(cutoff)

  // What shoppers see at checkout: the zone's methods first, then options outside the zone.
  const options = [
    ...zone.methods.map((entry) => ({ id: entry.id, name: zoneMethodCopy[entry.id].name, detail: zoneMethodCopy[entry.id].detail(freeOver, cutoffShort), price: entry.price, on: entry.on, inZone: true })),
    ...extras,
  ]

  const toggleOption = (option, on) => {
    if (on && option.price == null) {
      // Nothing to charge yet, so ask for the fee instead of switching it on.
      setNotice(`Set a fee for ${option.name} before turning it on.`)
      setEditing(option.id)
      return
    }
    if (option.inZone) setZone({ ...zone, methods: zone.methods.map((entry) => (entry.id === option.id ? { ...entry, on } : entry)) })
    else setExtras(extras.map((entry) => (entry.id === option.id ? { ...entry, on } : entry)))
    setNotice(`${option.name} is now ${on ? 'shown' : 'hidden'} at checkout.`)
  }

  const saveOption = (values) => {
    if (editing === 'new') {
      setExtras([...extras, { id: `option-${Date.now()}`, ...values, on: true }])
      setNotice(`${values.name} added. Shoppers can choose it at checkout.`)
    } else {
      setExtras(extras.map((entry) => (entry.id === editing ? { ...entry, ...values } : entry)))
      setNotice(`${values.name} saved.`)
    }
    setEditing(null)
  }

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
        {deliveryStats.map((stat) => (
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
          <p role="status" className={notice ? '-my-1 text-[13px] font-medium text-[#027a48]' : 'sr-only'}>
            {notice}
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
                <button type="button" onClick={() => setEditing(option.inZone ? 'zone' : option.id)} aria-label={`Edit ${option.name}`} className={quietLink}>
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
              onChange={(event) => {
                setFreeOverText(event.target.value)
                if (/^\d+$/.test(event.target.value.trim())) setFreeOver(Number(event.target.value))
              }}
            />
            <SettingField
              label="Same-day cut-off time"
              value={cutoffText}
              error={cutoffValid ? '' : 'Enter a time such as 12:00pm'}
              onChange={(event) => {
                setCutoffText(event.target.value)
                const time = parseTime(event.target.value)
                if (time) setCutoff(time)
              }}
              // Tidy what was typed ("1pm" → "1:00pm") once the box is left.
              onBlur={() => cutoffValid && setCutoffText(formatTime(cutoff))}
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
      {editing === 'zone' && (
        <ZoneModal
          zone={zone}
          freeOver={freeOver}
          cutoff={cutoffShort}
          onClose={() => setEditing(null)}
          onSave={(next) => {
            setZone(next)
            setEditing(null)
            setNotice(`${next.name} zone saved.`)
          }}
        />
      )}
      {editing && editing !== 'zone' && <OptionModal option={extras.find((entry) => entry.id === editing)} onSave={saveOption} onClose={() => setEditing(null)} />}
    </>
  )
}

export default Delivery
