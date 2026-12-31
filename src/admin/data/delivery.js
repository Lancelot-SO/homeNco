import { orderDelivery, orderStatuses } from './orders'

// What the admin's Delivery screens share. Options, fees and riders are read from Supabase; what is on the road
// is worked out from the orders. Live tracking and failed deliveries are still the designed samples.

// "12:00pm" → { hour: 12, minute: 0, period: 'pm' }, or null when it is not a time.
export const parseTime = (text) => {
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i.exec(text.trim())
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  return hour >= 1 && hour <= 12 && minute < 60 ? { hour, minute, period: match[3].toLowerCase() } : null
}
export const formatTime = ({ hour, minute, period }) => `${hour}:${String(minute).padStart(2, '0')}${period}`
// The short form used in sentences: "12pm", "12:30pm".
export const shortTime = ({ hour, minute, period }) => `${hour}${minute ? `:${String(minute).padStart(2, '0')}` : ''}${period}`

const sameName = (a, b) => (a ?? '').trim().toLowerCase() === (b ?? '').trim().toLowerCase()
const deliveredToday = (order) => order.status === 'delivered' && (order.deliveredAt ?? '').startsWith('Today')
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

// The deliveries table: orders packed and waiting, on the road, or delivered today.
export const deliveriesToday = (orders) =>
  orders
    .filter((order) => order.status === 'packed' || order.status === 'out-for-delivery' || deliveredToday(order))
    .map((order) => {
      const delivery = orderDelivery(order)
      return {
        id: order.id,
        customer: { name: order.customer.name, initials: order.customer.initials, phone: order.customer.phone },
        area: order.customer.area || order.customer.region || '—',
        gps: order.customer.gps || 'No GPS address',
        method: delivery.short ?? delivery.label,
        rider: order.rider?.name ?? null,
        arrival: order.status === 'delivered' ? `Delivered ${(order.deliveredAt ?? '').replace('Today, ', '')}` : (delivery.expected ?? '—'),
        status: orderStatuses[order.status].label,
        tone: orderStatuses[order.status].tone,
      }
    })

// Each rider with what they are doing today, worked out from the orders that carry their name.
// `today` and `run` are [main line, muted line?]; `status` is a key of riderStatuses.
export const ridersToday = (riders, orders) => {
  const packed = orders.filter((order) => order.status === 'packed').length
  return riders.map((rider) => {
    const theirs = orders.filter((order) => sameName(order.rider?.name, rider.name))
    const carrying = theirs.filter((order) => order.status === 'out-for-delivery')
    const done = theirs.filter(deliveredToday).length
    const status = !rider.active ? 'off' : carrying.length ? (rider.courier ? 'in-transit' : 'on-route') : 'at-hub'
    const ids = carrying.map((order) => order.id)
    return {
      ...rider,
      partner: rider.courier ? rider.zone || 'Partner courier' : undefined,
      status,
      orders: ids,
      today: rider.courier ? [`${ids.length} handed over`] : [`${done} delivered`, `${ids.length} on route`],
      run: status === 'off' ? ['Off today'] : ids.length ? [runLabel(ids)] : ['At the hub', packed ? `${plural(packed, 'order')} packed` : 'No orders waiting'],
      // For the Assign a rider dialog.
      covers: rider.areas,
      load: ids.length ? `${plural(ids.length, 'order')} on route` : 'At the hub',
      eta: done ? `${done} delivered today` : '',
      brief: [rider.zone, ids.length ? `${ids.length} on route` : 'At the hub'].filter(Boolean).join(' · '),
    }
  })
}

// The four figures above the Delivery page. `optionsOn` is how many delivery options checkout offers.
export const deliveryStats = (orders, today, optionsOn) => {
  const out = orders.filter((order) => order.status === 'out-for-delivery')
  const onRoad = today.filter((rider) => rider.orders.length).length
  const waiting = orders.filter((order) => order.status === 'packed').length
  return [
    { label: 'Out for delivery', value: plural(out.length, 'order'), note: `${plural(onRoad, 'rider')} on the road`, tone: 'muted' },
    { label: 'Delivered today', value: String(orders.filter(deliveredToday).length), note: 'Marked delivered today', tone: 'muted' },
    { label: 'Waiting for a rider', value: plural(waiting, 'order'), note: waiting ? 'Packed and ready to go' : 'Nothing waiting', tone: waiting ? 'danger' : 'muted' },
    { label: 'Delivery options', value: String(optionsOn), note: 'Offered at checkout', tone: 'muted' },
  ]
}

// The four figures above the Riders page.
export const riderStats = (orders, today) => {
  const out = orders.filter((order) => order.status === 'out-for-delivery').length
  const couriers = today.filter((rider) => rider.courier)
  return [
    { label: 'Out for delivery', value: plural(out, 'order'), note: `${plural(today.filter((rider) => rider.orders.length).length, 'rider')} on route`, tone: 'muted' },
    { label: 'Delivered today', value: String(orders.filter(deliveredToday).length), note: 'Marked delivered today', tone: 'muted' },
    { label: 'Riders', value: String(today.filter((rider) => !rider.courier && rider.active).length), note: `${today.filter((rider) => !rider.active).length} off today`, tone: 'muted' },
    { label: 'Partner couriers', value: String(couriers.length), note: couriers.map((rider) => rider.name).join(', ') || 'None added yet', tone: 'muted' },
  ]
}

export const riderStatuses = {
  'on-route': { label: 'On route', tone: 'info' },
  'at-hub': { label: 'At hub', tone: 'neutral' },
  'in-transit': { label: 'In transit', tone: 'warning' },
  off: { label: 'Off', tone: 'neutral' },
}

export const vehicles = ['Motorbike', 'Van', 'Bicycle']

// "HC-10496, 10493, 10488": the prefix once, as the designs write a run.
export const runLabel = (ids) => ids.map((id, index) => (index ? id.replace('HC-', '') : id)).join(', ')

export const waybillRows = (rider) => [['Courier', 'Order', 'Destination', 'Arrival'], ...rider.orders.map((id) => [rider.name, id, rider.partner ?? rider.zone, rider.run[1] ?? ''])]

// Live tracking. Pin and stop positions are in pixels on the 760 × 620 map of the design.
export const mapSize = { width: 760, height: 620 }
export const trackedRiders = [
  { id: 'yaw-asante', name: 'Yaw Asante', initials: 'YA', phone: '024 412 7781', status: 'On route', tone: 'info', place: 'East Legon · Spintex', order: 'HC-10496', job: 'HC-10496 · Kofi Asante', eta: 'Arriving 2:10pm (8 min)', pin: { x: 197, y: 237 }, moving: true },
  { id: 'ama-darko', name: 'Ama Darko', initials: 'AD', phone: '055 980 2214', status: 'Arriving', tone: 'info', place: 'Tema', order: 'HC-10490', job: 'HC-10490 · Ama Darko', eta: 'Arriving 1:45pm (2 min)', pin: { x: 447, y: 357 }, moving: true },
  { id: 'kofi-ansah', name: 'Kofi Ansah', initials: 'KA', phone: '020 771 5530', status: 'At hub', tone: 'neutral', place: 'At Spintex hub', order: null, job: '4 orders packed', eta: 'Leaves 3:00pm', pin: { x: 577, y: 177 }, moving: false },
]
export const mapStops = [
  { x: 266, y: 306 },
  { x: 306, y: 186 },
  { x: 526, y: 426 },
  { x: 386, y: 256 },
]

// "024 412 7781" → "233244127781" for tel: and WhatsApp links.
export const internationalPhone = (phone) => `233${phone.replaceAll(' ', '').replace(/^0/, '')}`

// Failed deliveries. `fix` picks the dialog or link the row's button opens.
export const seedFailedDeliveries = [
  { id: 'HC-10481', date: '27 Nov', customer: 'Joyce Antwi', area: 'Madina', rider: 'Selorm', reason: 'Customer not answering', detail: 'Called 3 times · waited 15 min', attempts: 1, fix: 'reschedule', action: 'Reschedule' },
  { id: 'HC-10476', date: '26 Nov', customer: 'Peter Addo', area: 'Kasoa', rider: 'Yaw', reason: 'Wrong address', detail: 'GPS pointed to old house', attempts: 1, fix: 'address', action: 'Update address' },
  { id: 'HC-10468', date: '25 Nov', customer: 'Abigail Ofori', area: 'Takoradi', rider: 'VIP Courier', reason: 'Courier delay', detail: 'Package held at Takoradi depot', attempts: 2, fix: 'courier', action: 'Contact courier' },
  { id: 'HC-10459', date: '24 Nov', customer: 'Ben Quartey', area: 'Osu', rider: 'Kofi', reason: 'Refused · item damaged', detail: 'Box crushed in transit', attempts: 1, fix: 'return', action: 'Start return' },
]

// The next delivery days after Saturday 28 Nov 2026 (no Sunday deliveries).
export const rescheduleDays = ['Mon 30 Nov', 'Tue 1 Dec', 'Wed 2 Dec', 'Thu 3 Dec', 'Fri 4 Dec', 'Sat 5 Dec']
export const rescheduleWindows = ['Morning, 9am–12pm', 'Afternoon, 12pm–4pm', 'Evening, 4pm–7pm']

// Ghana Post GPS address such as GA-492-7413.
export const isGpsAddress = (text) => /^[A-Z]{2}-\d{3,4}-\d{4}$/.test(text.trim().toUpperCase())

// Who to chase when a partner courier is holding a parcel.
export const courierDesk = { name: 'VIP Courier, Takoradi depot', phone: '031 202 4471' }
